import type { Authorizer } from '../core/Authorizer';
import { jsonResponse } from '../core/http';
import type { OutreachManager } from '../managers/OutreachManager';

/** Bot de correos. De momento, solo administradores y solo en modo de pruebas. */
export class OutreachController {
  constructor(private readonly authorizer: Authorizer, private readonly outreach: OutreachManager) {}

  sendTest = async (request: Request): Promise<Response> => {
    const user = await this.authorizer.requireRole(request, 'admin');
    return jsonResponse(await this.outreach.sendTest(user));
  };
}
