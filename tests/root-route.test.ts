import { describe, expect, it, jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/app';
import { logger } from '../src/utils/logger';

describe('API root and missing routes', () => {
  it('returns API information at the root', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.body.data.version).toBe('1.0.0');
  });

  it('keeps missing routes at 404 without logging them as server errors', async () => {
    const warning = jest.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const error = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
    try {
      const response = await request(app).get('/missing-route?token=private');
      expect(response.status).toBe(404);
      expect(warning).toHaveBeenCalledWith('Request not found', {
        name: 'Error',
        statusCode: 404,
        method: 'GET',
        path: '/missing-route',
      });
      expect(error).not.toHaveBeenCalled();
    } finally {
      warning.mockRestore();
      error.mockRestore();
    }
  });
});
