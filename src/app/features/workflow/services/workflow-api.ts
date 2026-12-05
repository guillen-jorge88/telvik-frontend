import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StepFieldSchema, WorkflowEventName } from '../models/workflow-definition.model';
import { WorkflowInstance } from '../models/workflow-instance.model';
import { DispatchEventResponse, TransitionLog } from '../models/transition-log.model';

/**
 * Servicio HTTP encargado de comunicar el frontend Angular
 * con los endpoints del motor de flujos en NestJS.
 */
@Injectable({ providedIn: 'root' })
export class WorkflowApi {
  /* Inyectamos HttpClient con `inject()` y definimos la URL base del backend. */
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/workflow';

  /**
   * Crea una nueva instancia de flujo en el backend.
   * @param definitionId Identificador de la definición a instanciar (por defecto "approval-request").
   * @param initialContext Datos iniciales opcionales para precargar en el contexto.
   * @returns Observable con la instancia creada.
   */
  createInstance(
    definitionId = 'approval-request',
    initialContext: Record<string, unknown> = {},
  ): Observable<WorkflowInstance> {
    return this.http.post<WorkflowInstance>(`${this.baseUrl}/instances`, {
      definitionId,
      initialContext,
    });
  }

  /**
   * Consulta el estado actual y el contexto de una instancia existente.
   * @param instanceId Identificador único de la instancia.
   * @returns Observable con la instancia solicitada.
   */
  getInstance(instanceId: string): Observable<WorkflowInstance> {
    return this.http.get<WorkflowInstance>(`${this.baseUrl}/instances/${instanceId}`);
  }

  /**
   * Obtiene los campos del formulario correspondientes al paso actual de la instancia.
   * @param instanceId Identificador único de la instancia.
   * @returns Observable con el arreglo de campos `StepFieldSchema`.
   */
  getCurrentStepSchema(instanceId: string): Observable<StepFieldSchema[]> {
    return this.http.get<StepFieldSchema[]>(`${this.baseUrl}/instances/${instanceId}/schema`);
  }

  /**
   * Despacha un evento con su payload sobre una instancia de flujo.
   * @param instanceId Identificador único de la instancia.
   * @param event Nombre del evento a disparar (ej. "SUBMIT", "APPROVE", "REJECT").
   * @param payload Datos ingresados en el paso actual.
   * @returns Observable con la instancia actualizada y el log generado.
   */
  dispatchEvent(
    instanceId: string,
    event: WorkflowEventName,
    payload: Record<string, unknown> = {},
  ): Observable<DispatchEventResponse> {
    return this.http.post<DispatchEventResponse>(`${this.baseUrl}/instances/${instanceId}/events`, {
      event,
      payload,
    });
  }

  /**
   * Obtiene el historial de transiciones de una instancia.
   * @param instanceId Identificador único de la instancia.
   * @returns Observable con la lista de registros de transición.
   */
  getHistory(instanceId: string): Observable<TransitionLog[]> {
    return this.http.get<TransitionLog[]>(`${this.baseUrl}/instances/${instanceId}/history`);
  }
}
