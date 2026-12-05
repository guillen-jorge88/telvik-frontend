export type WorkflowEventName = string; // Nombre del evento a despachar (ej. "SUBMIT", "APPROVE")
export type WorkflowStateName = string; // Nombre del estado dentro del flujo (ej. "DRAFT")

export interface StepFieldSchema {
  name: string; // Clave del campo dentro del payload (ej. "amount")
  label: string; // Etiqueta visible en el formulario dinámico
  type: 'text' | 'number' | 'select' | 'boolean'; // Tipo de control de entrada
  required?: boolean; // Indica si el campo es obligatorio en el paso
  options?: string[]; // Opciones disponibles cuando `type` es "select"
}

export interface WorkflowTransitionRule {
  from: WorkflowStateName; // Estado origen de la transición
  event: WorkflowEventName; // Evento que dispara el cambio
  to: WorkflowStateName; // Estado destino si la regla se cumple
  requiredFields?: string[]; // Campos requeridos para ejecutar la transición
}

export interface WorkflowDefinition {
  id: string; // Identificador único de la definición de flujo
  name: string; // Nombre legible de la plantilla
  version: number; // Versión de la definición
  initialState: WorkflowStateName; // Estado inicial al crear una instancia
  finalStates?: string[]; // Estados terminales que cierran el flujo
  states: WorkflowStateName[]; // Estados permitidos en el flujo
  transitions: WorkflowTransitionRule[]; // Reglas de transición configuradas
  stepSchemas?: Record<WorkflowStateName, StepFieldSchema[]>; // Campos por estado
}
