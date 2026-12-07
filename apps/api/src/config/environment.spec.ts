import { environmentSchema } from './environment.js';

describe('environmentSchema', () => {
  it('parses the API configuration', () => {
    const environment = environmentSchema.parse({
      PORT: '4000',
      DATABASE_URL: 'postgresql://gymlog:password@localhost:5432/gymlog',
    });

    expect(environment).toEqual({
      PORT: 4000,
      DATABASE_URL: 'postgresql://gymlog:password@localhost:5432/gymlog',
    });
  });

  it('uses the default port', () => {
    const environment = environmentSchema.parse({
      DATABASE_URL: 'postgresql://gymlog:password@localhost:5432/gymlog',
    });

    expect(environment.PORT).toBe(3000);
  });

  it('rejects a non-PostgreSQL database URL', () => {
    const result = environmentSchema.safeParse({
      DATABASE_URL: 'mysql://gymlog:password@localhost:3306/gymlog',
    });

    expect(result.success).toBe(false);
  });
});
