import axios from 'axios';
import { config } from '../config/env.ts';

export class WhatsappService {

    
    static async sendWhatsappMessage(data: any) {
        try {
            // const token = config.WHATSAPP_API_TOKEN;
            const token = config.WHATSAPP_API_TOKEN;
      
            const whatsappConfig = {
                method: 'post',
                // url: config.WHATSAPP_API_URL,
                url: config.WHATSAPP_API_URL,
                headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            data: data
        };
        const response = await axios(whatsappConfig);
        console.log('WhatsApp response:', response.data);
        return response.data;
      
    } catch (error: any) {
      console.error('WhatsApp error:', error);
      throw new Error(`Failed to send WhatsApp message: ${error.message}`);
    }
  }
        
}