import { Injectable, Logger } from '@nestjs/common';

/**
 * SMS Gateway (external service from the Lab 03 architecture).
 * In this prototype the SMS is SIMULATED: the message is written to the server log
 * instead of calling a real provider. Replacing this one method with a provider's
 * HTTP API (e.g. Semaphore or Twilio) is the only change needed to send real SMS.
 */
@Injectable()
export class SmsGatewayService {
  private readonly logger = new Logger('SmsGateway');

  async send(phoneNumber: string, text: string): Promise<void> {
    this.logger.log(`[SIMULATED SMS] to ${phoneNumber}: ${text}`);
  }
}
