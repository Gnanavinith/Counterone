export const securitySchemes = {
  bearerAuth: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description:
      'Enter your JWT access token obtained from POST /api/v1/auth/login. Format: Bearer <token>',
  },
};
