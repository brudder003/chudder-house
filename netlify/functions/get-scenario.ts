import type { Handler } from '@netlify/functions';
import { prisma } from '../../src/lib/db';

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    const shareId = event.queryStringParameters?.id;
    if (!shareId) return { statusCode: 400, body: 'Missing id' };
    const row = await prisma.savedScenario.findUnique({ where: { shareId } });
    if (!row) return { statusCode: 404, body: 'Not found' };
    return {
      statusCode: 200,
      body: JSON.stringify({ inputs: row.inputs, scenarios: row.scenarios, createdAt: row.createdAt })
    };
  } catch (e) {
    return { statusCode: 500, body: 'Server Error' };
  }
};


