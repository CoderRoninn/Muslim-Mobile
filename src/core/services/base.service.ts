import type { AxiosRequestConfig } from 'axios';
import { apiClient } from '../../plugins/axios';

// Base of all services and holds the shared request methods
export abstract class BaseService {
  // Common start of the paths of a service like /auth
  protected readonly basePath: string;

  // Each service gives its own base path
  constructor(basePath: string) {
    // Adds the slash at the start when it is missing
    this.basePath = basePath.startsWith('/') ? basePath : `/${basePath}`;
  }

  // Puts the base path in front of the given path
  protected buildUrl(path: string): string {
    return `${this.basePath}${path}`;
  }

  // Sends a POST request with a body and gives back only the data of the answer
  protected async post<ResponseData, RequestData = unknown>(
    path = '',
    data?: RequestData,
    config?: AxiosRequestConfig,
  ): Promise<ResponseData> {
    const response = await apiClient.post<ResponseData>(
      this.buildUrl(path),
      data,
      config,
    );
    return response.data;
  }
}
