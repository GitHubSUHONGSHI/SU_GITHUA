import { mkdir, writeFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(__dirname, '..')
const outputPath = resolve(projectRoot, 'src/data/github-static.ts')
const execFileAsync = promisify(execFile)

const repositoryTargets = [
  { owner: 'GitHubSUHONGSHI', repo: 'ALBK' },
  { owner: 'GitHubSUHONGSHI', repo: 'AIJack_Card' },
  { owner: 'GitHubSUHONGSHI', repo: 'AILinux' },
]

const githubHeaders = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'github-project-portal-static-build',
}

async function fetchGitHubJson(url) {
  try {
    return await fetchGitHubJsonWithFetch(url)
  } catch (error) {
    if (process.platform !== 'win32') {
      throw error
    }

    return fetchGitHubJsonWithCurl(url)
  }
}

async function fetchGitHubJsonWithFetch(url) {
  const response = await fetch(url, { headers: githubHeaders })
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const message = data?.message ?? `GitHub API request failed with ${response.status}`
    throw new Error(`${message}: ${url}`)
  }

  if (!data) {
    throw new Error(`GitHub returned an empty response: ${url}`)
  }

  return data
}

async function fetchGitHubJsonWithCurl(url) {
  const { stdout } = await execFileAsync('curl.exe', [
    '--fail',
    '--silent',
    '--show-error',
    '--location',
    '--header',
    `Accept: ${githubHeaders.Accept}`,
    '--header',
    `X-GitHub-Api-Version: ${githubHeaders['X-GitHub-Api-Version']}`,
    '--user-agent',
    githubHeaders['User-Agent'],
    url,
  ])

  return JSON.parse(stdout)
}

function mapRepository(data) {
  return {
    name: data.name,
    fullName: data.full_name,
    description: data.description,
    htmlUrl: data.html_url,
    cloneUrl: data.clone_url,
    sshUrl: data.ssh_url,
    homepage: data.homepage,
    language: data.language,
    topics: data.topics ?? [],
    stars: data.stargazers_count,
    forks: data.forks_count,
    updatedAt: data.updated_at,
  }
}

function mapCommit(item) {
  return {
    sha: item.sha,
    message: item.commit.message,
    committedAt: item.commit.author?.date ?? item.commit.committer?.date ?? '',
  }
}

async function buildStaticData() {
  const repositories = []

  for (const target of repositoryTargets) {
    const baseUrl = `https://api.github.com/repos/${target.owner}/${target.repo}`
    const [repository, commits] = await Promise.all([
      fetchGitHubJson(baseUrl),
      fetchGitHubJson(`${baseUrl}/commits?per_page=100`),
    ])

    repositories.push({
      target,
      repository: mapRepository(repository),
      commits: commits.map(mapCommit).filter((commit) => commit.committedAt),
    })
  }

  return repositories
}

const staticRepositories = await buildStaticData()
const generatedAt = new Date().toISOString()

const file = `import type { GitHubCommit, GitHubRepository } from '../services/github'
import type { RepositoryTarget } from './repositories'

export interface StaticRepositorySnapshot {
  target: RepositoryTarget
  repository: GitHubRepository
  commits: GitHubCommit[]
}

export const staticGithubGeneratedAt = ${JSON.stringify(generatedAt)}

export const staticGithubRepositories = ${JSON.stringify(staticRepositories, null, 2)} satisfies StaticRepositorySnapshot[]
`

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, file, 'utf8')

console.log(`Generated ${staticRepositories.length} repository snapshots at ${outputPath}`)
