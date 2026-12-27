import { Controller, Post, Body } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { AiService } from './ai.service';

export class ChatMessageDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  message: string;
}

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('chat')
  async chat(@Body() dto: ChatMessageDto): Promise<{ reply: string }> {
    const reply = await this.aiService.chat(dto.message);
    return { reply };
  }
}
