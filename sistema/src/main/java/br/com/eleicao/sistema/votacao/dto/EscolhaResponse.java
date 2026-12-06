package br.com.eleicao.sistema.votacao.dto;

import br.com.eleicao.sistema.shared.enums.Cargo;
import br.com.eleicao.sistema.shared.enums.TipoVoto;

public record EscolhaResponse(Cargo cargo, String descricao, TipoVoto tipo, Integer numero, String candidato,
                              String partido) {}
