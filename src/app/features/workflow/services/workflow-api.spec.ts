import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WorkflowApi } from './workflow-api';

describe('WorkflowApi', () => {
  let service: WorkflowApi;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WorkflowApi);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeTruthy();
  });

  it('debe crear una instancia en POST /workflow/instances', () => {
    service.createInstance('approval-request').subscribe((res) => {
      expect(res.id).toBe('inst-1');
      expect(res.definitionId).toBe('approval-request');
      expect(res.currentState).toBe('DRAFT');
    });

    const req = httpMock.expectOne('http://localhost:3000/workflow/instances');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      definitionId: 'approval-request',
      initialContext: {},
    });

    req.flush({
      id: 'inst-1',
      definitionId: 'approval-request',
      definitionVersion: 1,
      currentState: 'DRAFT',
      context: {},
      createdAt: '2026-12-05T00:00:00.000Z',
      updatedAt: '2026-12-05T00:00:00.000Z',
    });
  });

  it('debe consultar una instancia en GET /workflow/instances/:id', () => {
    service.getInstance('inst-1').subscribe((res) => {
      expect(res.id).toBe('inst-1');
      expect(res.currentState).toBe('SUBMITTED');
    });

    const req = httpMock.expectOne('http://localhost:3000/workflow/instances/inst-1');
    expect(req.request.method).toBe('GET');

    req.flush({
      id: 'inst-1',
      definitionId: 'approval-request',
      definitionVersion: 1,
      currentState: 'SUBMITTED',
      context: { title: 'Licencia', amount: 100 },
      createdAt: '2026-12-05T00:00:00.000Z',
      updatedAt: '2026-12-05T00:00:01.000Z',
    });
  });

  it('debe obtener el esquema del paso en GET /workflow/instances/:id/schema', () => {
    service.getCurrentStepSchema('inst-1').subscribe((schema) => {
      expect(schema).toHaveLength(2);
      expect(schema[0].name).toBe('title');
      expect(schema[1].name).toBe('amount');
    });

    const req = httpMock.expectOne('http://localhost:3000/workflow/instances/inst-1/schema');
    expect(req.request.method).toBe('GET');

    req.flush([
      { name: 'title', label: 'Título de la solicitud', type: 'text', required: true },
      { name: 'amount', label: 'Monto', type: 'number', required: true },
    ]);
  });

  it('debe despachar un evento en POST /workflow/instances/:id/events', () => {
    service
      .dispatchEvent('inst-1', 'SUBMIT', { title: 'Licencia', amount: 100 })
      .subscribe((res) => {
        expect(res.instance.currentState).toBe('SUBMITTED');
        expect(res.log.fromState).toBe('DRAFT');
        expect(res.log.toState).toBe('SUBMITTED');
        expect(res.log.event).toBe('SUBMIT');
      });

    const req = httpMock.expectOne('http://localhost:3000/workflow/instances/inst-1/events');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      event: 'SUBMIT',
      payload: { title: 'Licencia', amount: 100 },
    });

    req.flush({
      instance: {
        id: 'inst-1',
        definitionId: 'approval-request',
        definitionVersion: 1,
        currentState: 'SUBMITTED',
        context: { title: 'Licencia', amount: 100 },
        createdAt: '2026-12-05T00:00:00.000Z',
        updatedAt: '2026-12-05T00:00:01.000Z',
      },
      log: {
        id: 'log-1',
        instanceId: 'inst-1',
        fromState: 'DRAFT',
        toState: 'SUBMITTED',
        event: 'SUBMIT',
        payload: { title: 'Licencia', amount: 100 },
        timestamp: '2026-12-05T00:00:01.000Z',
      },
    });
  });

  it('debe obtener el historial en GET /workflow/instances/:id/history', () => {
    service.getHistory('inst-1').subscribe((logs) => {
      expect(logs).toHaveLength(1);
      expect(logs[0].event).toBe('SUBMIT');
    });

    const req = httpMock.expectOne('http://localhost:3000/workflow/instances/inst-1/history');
    expect(req.request.method).toBe('GET');

    req.flush([
      {
        id: 'log-1',
        instanceId: 'inst-1',
        fromState: 'DRAFT',
        toState: 'SUBMITTED',
        event: 'SUBMIT',
        payload: { title: 'Licencia', amount: 100 },
        timestamp: '2026-12-05T00:00:01.000Z',
      },
    ]);
  });
});
