import type { RepositoryTarget } from '../data/repositories'
import type { GitHubRepository } from '../services/github'

export type RepositoryState =
  | { status: 'loading'; target: RepositoryTarget }
  | { status: 'success'; target: RepositoryTarget; repository: GitHubRepository }
  | { status: 'error'; target: RepositoryTarget; message: string; statusCode?: number }
