import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { EleicaoService } from './eleicao.service';
import type { EleicaoRequest } from './eleicao.service';
import type { Eleicao } from '../models/models';
import { SituacaoEleicao, Turno } from '../enums';
import { environment } from '../../../environments/environment';

describe('EleicaoService', () => {
  let service: EleicaoService;
  let httpMock: HttpTestingController;

  const url = `${environment.apiUrl}/eleicoes`;

  const dados: EleicaoRequest = {
    data: '2026-12-07',
    turno: Turno.PRIMEIRO,
    horaAbertura: '08:00',
    horaEncerramento: '17:00',
  };

  const eleicao: Eleicao = {
    id: 1,
    ...dados,
    situacao: SituacaoEleicao.AGENDADA,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EleicaoService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(EleicaoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve criar o servico', () => {
    expect(service).toBeTruthy();
  });

  it('deve listar as eleicoes', () => {
    service.listar().subscribe((resultado) => {
      expect(resultado).toEqual([eleicao]);
    });

    const req = httpMock.expectOne(url);

    expect(req.request.method).toBe('GET');

    req.flush([eleicao]);
  });

  it('deve buscar uma eleicao pelo id', () => {
    service.buscar(1).subscribe((resultado) => {
      expect(resultado).toEqual(eleicao);
    });

    const req = httpMock.expectOne(`${url}/1`);

    expect(req.request.method).toBe('GET');

    req.flush(eleicao);
  });

  it('deve cadastrar uma eleicao', () => {
    service.cadastrar(dados).subscribe((resultado) => {
      expect(resultado).toEqual(eleicao);
    });

    const req = httpMock.expectOne(url);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dados);

    req.flush(eleicao, {
      status: 201,
      statusText: 'Created',
    });
  });

  it('deve atualizar uma eleicao', () => {
    const dadosAtualizados: EleicaoRequest = {
      ...dados,
      horaEncerramento: '18:00',
    };

    const eleicaoAtualizada = {
      ...eleicao,
      ...dadosAtualizados,
    };

    service.atualizar(1, dadosAtualizados).subscribe((resultado) => {
      expect(resultado).toEqual(eleicaoAtualizada);
    });

    const req = httpMock.expectOne(`${url}/1`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(dadosAtualizados);

    req.flush(eleicaoAtualizada);
  });

  it('deve abrir uma eleicao', () => {
    const aberta = {
      ...eleicao,
      situacao: SituacaoEleicao.ABERTA,
    };

    service.abrir(1).subscribe((resultado) => {
      expect(resultado.situacao).toBe(SituacaoEleicao.ABERTA);
    });

    const req = httpMock.expectOne(`${url}/1/abrir`);

    expect(req.request.method).toBe('PATCH');

    req.flush(aberta);
  });

  it('deve encerrar uma eleicao', () => {
    const encerrada = {
      ...eleicao,
      situacao: SituacaoEleicao.ENCERRADA,
    };

    service.encerrar(1).subscribe((resultado) => {
      expect(resultado.situacao).toBe(SituacaoEleicao.ENCERRADA);
    });

    const req = httpMock.expectOne(`${url}/1/encerrar`);

    expect(req.request.method).toBe('PATCH');

    req.flush(encerrada);
  });

  it('deve retornar a eleicao aberta', () => {
    const aberta: Eleicao = {
      ...eleicao,
      id: 2,
      situacao: SituacaoEleicao.ABERTA,
    };

    service.eleicaoAtual().subscribe((resultado) => {
      expect(resultado).toEqual(aberta);
    });

    const req = httpMock.expectOne(url);

    expect(req.request.method).toBe('GET');

    req.flush([eleicao, aberta]);
  });

  it('deve retornar null quando nao houver eleicao aberta', () => {
    service.eleicaoAtual().subscribe((resultado) => {
      expect(resultado).toBeNull();
    });

    const req = httpMock.expectOne(url);

    req.flush([eleicao]);
  });

  it('deve retornar null quando a lista estiver vazia', () => {
    service.eleicaoAtual().subscribe((resultado) => {
      expect(resultado).toBeNull();
    });

    const req = httpMock.expectOne(url);

    req.flush([]);
  });

  it('deve propagar o erro 409 ao tentar abrir uma eleicao', () => {
    const mensagem = 'Eleicao fora do horario permitido para abertura';

    service.abrir(1).subscribe({
      next: () => {
        throw new Error('A requisicao deveria falhar');
      },
      error: (erro) => {
        expect(erro.status).toBe(409);
        expect(erro.error.message).toBe(mensagem);
      },
    });

    const req = httpMock.expectOne(`${url}/1/abrir`);

    req.flush(
      { message: mensagem },
      {
        status: 409,
        statusText: 'Conflict',
      },
    );
  });
});