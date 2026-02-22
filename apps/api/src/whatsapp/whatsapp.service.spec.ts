import { WhatsAppService } from './whatsapp.service';

describe('WhatsAppService', () => {
  it('parses webhook payload', () => {
    const service = new WhatsAppService({} as any);
    const parsed = service.parseWebhook({
      entry: [{ changes: [{ value: { metadata: { phone_number_id: '1' }, messages: [{ from: '5511', text: { body: 'status abc123' } }] } }] }]
    });

    expect(parsed.from).toBe('5511');
    expect(parsed.text).toContain('status');
  });
});
