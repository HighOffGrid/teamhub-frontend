import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { getErrorMessage } from "./errors";

function axiosError(status: number, data: unknown) {
  return new AxiosError("falha", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    statusText: "",
    data,
    headers: {},
    config: {},
  } as AxiosResponse);
}

describe("getErrorMessage", () => {
  const fallback = "Mensagem padrão";

  it("retorna detail quando é texto", () => {
    const error = axiosError(404, { detail: "Organização não encontrada" });
    expect(getErrorMessage(error, fallback)).toBe("Organização não encontrada");
  });

  it("une as mensagens de detail em lista (422)", () => {
    const error = axiosError(422, {
      detail: [{ msg: "Campo obrigatório" }, { msg: "Valor inválido" }],
    });
    expect(getErrorMessage(error, fallback)).toBe(
      "Campo obrigatório, Valor inválido"
    );
  });

  it("retorna detail.message quando detail é objeto (429)", () => {
    const error = axiosError(429, {
      detail: { message: "Limite de taxa excedido" },
    });
    expect(getErrorMessage(error, fallback)).toBe("Limite de taxa excedido");
  });

  it("usa a mensagem padrão para formatos desconhecidos", () => {
    const error = axiosError(500, { detail: { outro: 1 } });
    expect(getErrorMessage(error, fallback)).toBe(fallback);
  });

  it("usa a mensagem padrão para erros que não são do Axios", () => {
    expect(getErrorMessage(new Error("x"), fallback)).toBe(fallback);
  });
});