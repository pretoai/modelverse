import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { environment } from '@/environments/environment';

export const ApiInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  // Only process requests to our API
  if (!req.url.startsWith(environment.apiUrl) && 
      !req.url.startsWith(environment.userUrl) && 
      !req.url.startsWith(environment.modelUrl)) {
    return next(req);
  }

  // Parse the URL
  const url = new URL(req.url);
  
  // Add trailing slash if not present and before query parameters
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
  }

  // Clone the request with the modified URL
  const modifiedReq = req.clone({
    url: url.toString()
  });

  return next(modifiedReq);
};
