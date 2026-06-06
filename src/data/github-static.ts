import type { GitHubCommit, GitHubRepository } from '../services/github'
import type { RepositoryTarget } from './repositories'

export interface StaticRepositorySnapshot {
  target: RepositoryTarget
  repository: GitHubRepository
  commits: GitHubCommit[]
}

export const staticGithubGeneratedAt = "2026-06-06T05:30:12.903Z"

export const staticGithubRepositories = [
  {
    "target": {
      "owner": "GitHubSUHONGSHI",
      "repo": "ALBK"
    },
    "repository": {
      "name": "ALBK",
      "fullName": "GitHubSUHONGSHI/ALBK",
      "description": "联系githua总结项目网站",
      "htmlUrl": "https://github.com/GitHubSUHONGSHI/ALBK",
      "cloneUrl": "https://github.com/GitHubSUHONGSHI/ALBK.git",
      "sshUrl": "git@github.com:GitHubSUHONGSHI/ALBK.git",
      "homepage": null,
      "language": "Vue",
      "topics": [],
      "stars": 0,
      "forks": 0,
      "updatedAt": "2026-06-05T16:15:31Z"
    },
    "commits": [
      {
        "sha": "abd1f28e36c97f86d893638a65b3b18261eb1cef",
        "message": "Merge remote-tracking branch 'origin/main'",
        "committedAt": "2026-06-05T16:15:11Z"
      },
      {
        "sha": "968984a8add215d341727b9b794158369da3eea1",
        "message": "Refine enterprise UI layout",
        "committedAt": "2026-06-05T16:14:15Z"
      },
      {
        "sha": "24d90aefe3c55e05c7cc699d08ce921df150448a",
        "message": "Initial commit",
        "committedAt": "2026-06-05T16:11:54Z"
      },
      {
        "sha": "71a72e8340220641cd7cfa7a9f95c0fda05a9edb",
        "message": "Initial commit",
        "committedAt": "2026-06-04T15:26:05Z"
      }
    ]
  },
  {
    "target": {
      "owner": "GitHubSUHONGSHI",
      "repo": "AIJack_Card"
    },
    "repository": {
      "name": "AIJack_Card",
      "fullName": "GitHubSUHONGSHI/AIJack_Card",
      "description": "AI个人电子名片网站",
      "htmlUrl": "https://github.com/GitHubSUHONGSHI/AIJack_Card",
      "cloneUrl": "https://github.com/GitHubSUHONGSHI/AIJack_Card.git",
      "sshUrl": "git@github.com:GitHubSUHONGSHI/AIJack_Card.git",
      "homepage": null,
      "language": "CSS",
      "topics": [],
      "stars": 0,
      "forks": 0,
      "updatedAt": "2026-05-30T07:54:26Z"
    },
    "commits": [
      {
        "sha": "fd39263a434a388650379cedce06a42fed17f6fd",
        "message": "Merge branch 'main' of https://github.com/GitHubSUHONGSHI/AIJack_Card",
        "committedAt": "2026-05-30T07:52:28Z"
      },
      {
        "sha": "c6797598fc052a8f987cd67a44919e4c3daac6ee",
        "message": "init：AI电子名片网站",
        "committedAt": "2026-05-30T07:48:47Z"
      },
      {
        "sha": "ea67197b87fc7f9fb69a36574bc0e736e9e5a087",
        "message": "Initial commit",
        "committedAt": "2026-05-30T07:43:36Z"
      }
    ]
  },
  {
    "target": {
      "owner": "GitHubSUHONGSHI",
      "repo": "AILinux"
    },
    "repository": {
      "name": "AILinux",
      "fullName": "GitHubSUHONGSHI/AILinux",
      "description": "AI个人Linux学习网站",
      "htmlUrl": "https://github.com/GitHubSUHONGSHI/AILinux",
      "cloneUrl": "https://github.com/GitHubSUHONGSHI/AILinux.git",
      "sshUrl": "git@github.com:GitHubSUHONGSHI/AILinux.git",
      "homepage": null,
      "language": null,
      "topics": [],
      "stars": 0,
      "forks": 0,
      "updatedAt": "2026-06-02T15:27:49Z"
    },
    "commits": [
      {
        "sha": "324982367aa37d031f5d93b800d98f00c6199ead",
        "message": "Initial commit",
        "committedAt": "2026-06-02T15:14:18Z"
      }
    ]
  }
] satisfies StaticRepositorySnapshot[]
