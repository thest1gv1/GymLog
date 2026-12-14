import { Controller, Get, NotFoundException, Post } from '@nestjs/common';
import { WorkoutsService } from './workouts.service.js';

@Controller('workouts')
export class WorkoutsController {
  constructor(private readonly workoutsService: WorkoutsService) {}

  @Get('active')
  async getActiveWorkout() {
    const workout = await this.workoutsService.findActiveWorkout();

    if (!workout) {
      throw new NotFoundException('No active workout');
    }

    return workout;
  }

  @Post('start')
  startWorkout() {
    return this.workoutsService.startWorkout();
  }
}
