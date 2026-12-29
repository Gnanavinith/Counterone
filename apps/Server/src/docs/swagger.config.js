import path from 'node:path';
import { fileURLToPath } from 'node:url';
import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../config/env.js';
import { securitySchemes } from './swagger.security.js';
import { swaggerTags } from './swagger.tags.js';
import { commonSchemas } from './swagger.schemas.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Garment Suite API',
      version: env.appVersion || '1.0.0',
      description:
        'Garment Suite multi-tenant SaaS retail & wholesale billing, inventory, and business management API.',
    },
    servers: [
      {
        url: `http://localhost:${env.port}/api/v1`,
        description: 'Local Development Server',
      },
    ],
    tags: swaggerTags,
    components: {
      securitySchemes,
      schemas: commonSchemas,
    },
  },
  apis: [
    path.resolve(__dirname, './paths.docs.js'),
    path.resolve(__dirname, '../routes/*.js'),
    path.resolve(__dirname, '../modules/**/*.routes.js'),
  ],
};

export const swaggerSpec = swaggerJsdoc(options);
export default swaggerSpec;
