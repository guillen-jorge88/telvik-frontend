import { Component, input } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { TransitionLog } from '../../models/transition-log.model';

@Component({
  imports: [JsonPipe],
  selector: 'app-workflow-history',
  styleUrl: './workflow-history.scss',
  templateUrl: './workflow-history.html',
})
export class WorkflowHistory {
  readonly logs = input<TransitionLog[]>([]); // Registros cronológicos de transición
}
