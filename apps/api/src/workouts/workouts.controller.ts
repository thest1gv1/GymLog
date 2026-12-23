import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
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

  @Get(':id')
  async getWorkout(@Param('id', ParseUUIDPipe) id: string) {
    const workout = await this.workoutsService.findWorkoutById(id);

    if (!workout) {
      throw new NotFoundException('Workout not found');
    }

    return workout;
  }

  @Post('start')
  startWorkout() {
    return this.workoutsService.startWorkout();
  }

  @Post(':id/exercises')
  addExercise(@Param('id', ParseUUIDPipe) id: string) {
    return this.workoutsService.addExercise(id);
  }
}
