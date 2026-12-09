"use client";

import { useCallback, useSyncExternalStore } from "react";
import { todayKst } from "@/lib/date";
import {
  addTicket,
  parseSavedTickets,
  removeTicket,
  serializeSavedTickets,
  type AddTicketStatus,
  type SavedTicket,
} from "./savedTickets";

/** 이 브라우저의 localStorage 에만 저장한다. 서버로 보내지 않는다 */
const STORAGE_KEY = "lotto-stats:my-numbers:v1";
const CHANGE_EVENT = "lotto-stats:my-numbers-change";

let cache: { raw: string | null; tickets: SavedTicket[] } = { raw: null, tickets: [] };

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // 저장소를 막아 둔 브라우저(일부 사생활 보호 모드 등)는 빈 목록으로 본다
    return null;
  }
}

function getSnapshot(): SavedTicket[] {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, tickets: parseSavedTickets(raw) };
  return cache.tickets;
}

function getServerSnapshot(): null {
  return null;
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage); // 다른 탭에서 바꾼 경우
  window.addEventListener(CHANGE_EVENT, onChange); // 같은 탭의 다른 컴포넌트에서 바꾼 경우
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function write(tickets: readonly SavedTicket[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeSavedTickets(tickets));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return true;
}

export type SaveTicketStatus = AddTicketStatus | "unavailable";

export interface SavedTicketsApi {
  /** 서버 렌더·첫 화면에서는 null (저장된 값은 브라우저에서만 읽을 수 있다) */
  tickets: SavedTicket[] | null;
  save: (numbers: readonly number[]) => SaveTicketStatus;
  remove: (id: string) => void;
}

export function useSavedTickets(): SavedTicketsApi {
  const tickets = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const save = useCallback((numbers: readonly number[]): SaveTicketStatus => {
    const result = addTicket(getSnapshot(), numbers, todayKst(new Date()));
    if (result.status !== "added") return result.status;
    return write(result.tickets) ? "added" : "unavailable";
  }, []);

  const remove = useCallback((id: string) => {
    write(removeTicket(getSnapshot(), id));
  }, []);

  return { tickets, save, remove };
}
