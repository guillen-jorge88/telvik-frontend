import { WorkflowStateName } from './workflow-definition.model';

export interface WorkflowInstance {
  id: string; // Identificador único de la instancia
  definitionId: string; // Identificador de la definición asociada
  definitionVersion: number; // Versión de la definición aplicada
  currentState: WorkflowStateName; // Estado actual de la instancia
  context: Record<string, unknown>; // Datos acumulados durante el flujo
  createdAt: string; // Fecha de creación en formato ISO
  updatedAt: string; // Fecha de última actualización en formato ISO
}
