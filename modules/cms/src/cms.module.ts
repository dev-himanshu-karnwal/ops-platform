import { Module } from '@nestjs/common';
import { CmsController } from './cms.controller.js';

@Module({ controllers: [CmsController] })
export class CmsModule {}
