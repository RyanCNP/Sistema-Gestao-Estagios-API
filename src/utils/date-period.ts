import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";

export function parseIsoCalendarDate(value: string, label: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(`${label} deve usar o formato AAAA-MM-DD.`, HttpCode.BadRequest);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new ApiError(`${label} não é uma data válida.`, HttpCode.BadRequest);
  }
  return date;
}

export function assertIsoDateRange(
  start: string,
  end: string,
  label: string
) {
  const startDate = parseIsoCalendarDate(start, `${label} inicial`);
  const endDate = parseIsoCalendarDate(end, `${label} final`);
  if (endDate < startDate) {
    throw new ApiError(
      `A data final do ${label} deve ser igual ou posterior à inicial.`,
      HttpCode.BadRequest
    );
  }
  return { startDate, endDate };
}

export function addMonthsToIsoDate(value: string, months: number): string {
  const date = parseIsoCalendarDate(value, "Data");
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const finalDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
  ).getUTCDate();
  date.setUTCDate(Math.min(day, finalDay));
  return date.toISOString().slice(0, 10);
}
