import type { Handler } from '@netlify/functions';
import { prisma } from '../../src/lib/db';
import { InputSchema, ScenariosSchema } from '../../src/lib/validation';
import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', 10);

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const inputsParse = InputSchema.safeParse(body.inputs);
    const scenariosParse = ScenariosSchema.safeParse(body.scenarios);
    if (!inputsParse.success || !scenariosParse.success) {
      return { statusCode: 400, body: 'Invalid payload' };
    }
    const shareId = nanoid();
    const row = await prisma.savedScenario.create({
      data: {
        shareId,
        inputs: inputsParse.data as unknown as any,
        scenarios: scenariosParse.data as unknown as any
      },
      select: { id: true, shareId: true }
    });
    return { statusCode: 200, body: JSON.stringify(row) };
  } catch (e) {
    return { statusCode: 500, body: 'Server Error' };
  }
};


