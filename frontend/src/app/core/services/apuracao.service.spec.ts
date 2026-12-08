import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApuracaoService } from './apuracao.service';
import { Cargo } from '../enums';

describe('ApuracaoService', () => {
  let service: ApuracaoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApuracaoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('parcial envia eleicaoId e cargo como query params', () => {
    service.parcial(7, Cargo.GOVERNADOR).subscribe();

    const req = http.expectOne((r) => r.url.endsWith('/apuracao/parcial'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('eleicaoId')).toBe('7');
    expect(req.request.params.get('cargo')).toBe('GOVERNADOR');
    req.flush({ cargo: 'GOVERNADOR', candidatos: [], brancos: 0, nulos: 0 });
  });

  it('resultado envia somente eleicaoId', () => {
    service.resultado(7).subscribe();

    const req = http.expectOne((r) => r.url.endsWith('/apuracao/resultado'));
    expect(req.request.params.get('eleicaoId')).toBe('7');
    expect(req.request.params.has('cargo')).toBe(false);
    req.flush([]);
  });

  it('listarEleicoes chama GET /eleicoes', () => {
    service.listarEleicoes().subscribe();

    const req = http.expectOne((r) => r.url.endsWith('/eleicoes'));
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('propaga erro 409 para a página tratar a situação da eleição', () => {
    let status = 0;
    service.parcial(7, Cargo.SENADOR).subscribe({ error: (e) => (status = e.status) });

    http.expectOne((r) => r.url.endsWith('/apuracao/parcial')).flush(
      { message: 'A apuração parcial só fica disponível com a eleição ABERTA' },
      { status: 409, statusText: 'Conflict' },
    );
    expect(status).toBe(409);
  });
});
