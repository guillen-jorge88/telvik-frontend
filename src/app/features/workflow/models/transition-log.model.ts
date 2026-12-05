import { WorkflowEventName, WorkflowStateName } from './workflow-definition.model';
import { WorkflowInstance } from './workflow-instance.model';

export interface TransitionLog {
  id: string; // Identificador único del registro de historial
  instanceId: string; // ID de la instancia a la que pertenece el log
  fromState: WorkflowStateName; // Estado previo antes de la transición
  toState: WorkflowStateName; // Estado resultante tras la transición
  event: WorkflowEventName; // Evento despachado
  payload: Record<string, unknown>; // Datos enviados con el evento
  timestamp: string; // Fecha y hora exacta de la transición (ISO)
}

export interface DispatchEventResponse {
  instance: WorkflowInstance; // Instancia actualizada tras procesar el evento
  log: TransitionLog; // Registro de auditoría generado por la transición
}
