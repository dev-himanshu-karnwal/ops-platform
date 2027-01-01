import { Module } from '@nestjs/common';
import { AdminPanelModule } from './admin/admin-panel.module.js';

@Module({ imports: [AdminPanelModule] })
export class PlatformModule {}
