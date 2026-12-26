/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';

const chainCallMock = jest.fn().mockResolvedValue({ response: 'pipeline-response' });

await jest.unstable_mockModule('../../services/langchain-memory.service.js', () => ({
  getConversationChain: jest.fn().mockResolvedValue({
    chain: { call: chainCallMock }
  })
}));

await jest.unstable_mockModule('../../services/loan-pipeline.service.js', () => ({
  getAllLoans: jest.fn().mockResolvedValue([]),
  getPipelineStats: jest.fn().mockResolvedValue({})
}));

await jest.unstable_mockModule('../../services/database.service.js', () => ({
  getPool: jest.fn()
}));

await jest.unstable_mockModule('../../services/disaster-impact-graph.service.js', () => ({
  findSimilarNodes: jest.fn().mockResolvedValue([])
}));

const {
  chatWithAI,
  chatWithDisasterExpert,
  __testResolveDisasterExpertType,
} = await import('../../controllers/loan-pipeline-ai.controller.js');

const createRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('loan-pipeline-ai.controller', () => {
  test('chatWithAI returns 400 when message is missing', async () => {
    const req = { body: { userId: 'user-1' } };
    const res = createRes();

    await chatWithAI(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Message is required'
    });
  });

  test('chatWithAI returns response when valid', async () => {
    const req = { body: { message: 'Hello', userId: 'user-1' } };
    const res = createRes();

    await chatWithAI(req, res);

    expect(chainCallMock).toHaveBeenCalledWith({ input: 'Hello' });
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        response: 'pipeline-response'
      })
    );
  });

  test('chatWithDisasterExpert returns response when valid', async () => {
    const req = { body: { message: 'Risk?', userId: 'user-1' } };
    const res = createRes();

    await chatWithDisasterExpert(req, res);

    expect(chainCallMock).toHaveBeenCalledWith({ input: 'Risk?' });
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        response: 'pipeline-response'
      })
    );
  });

  test('resolves portfolio analyst profile and session', () => {
    expect(__testResolveDisasterExpertType({ expertProfile: 'portfolio' }, 'x')).toBe(
      'disaster-portfolio-analyst'
    );
    expect(__testResolveDisasterExpertType({}, 'unified-disaster-portfolio')).toBe(
      'disaster-portfolio-analyst'
    );
    expect(__testResolveDisasterExpertType({ expertProfile: 'processor' }, 'x')).toBe(
      'disaster-processor-expert'
    );
  });

  test('chatWithDisasterExpert tags portfolio expertType', async () => {
    const req = {
      body: {
        message: 'Where are we concentrated?',
        userId: 'user-1',
        sessionId: 'unified-disaster-portfolio',
        context: { expertProfile: 'portfolio' },
      },
    };
    const res = createRes();
    await chatWithDisasterExpert(req, res);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        context: expect.objectContaining({ expertType: 'disaster-portfolio-analyst' }),
      })
    );
  });

  test('chatWithDisasterExpert processor prompt includes ops-triage and /near vs graph NEAR invariants', async () => {
    const { getConversationChain } = await import('../../services/langchain-memory.service.js');
    getConversationChain.mockClear();

    const req = {
      body: {
        message: 'How should I triage this event?',
        userId: 'user-1',
        sessionId: 'unified-disaster-processor',
        context: { expertProfile: 'processor' },
      },
    };
    const res = createRes();
    await chatWithDisasterExpert(req, res);

    expect(getConversationChain).toHaveBeenCalled();
    const systemPrompt = getConversationChain.mock.calls[0][1];
    expect(systemPrompt).toMatch(/ops triage/i);
    expect(systemPrompt).toMatch(/\/api\/disasters\/near/);
    expect(systemPrompt).toMatch(/seeded_at/);
  });
});
