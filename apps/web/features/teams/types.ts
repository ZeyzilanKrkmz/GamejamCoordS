/** GEÇİCİ tipler (ui-profile B-11). Takım kurma kuralları ve yaratıcı girdiler sunucudadır. */
export interface TeamMember { id: string; name: string; role?: string; isYou?: boolean }
export interface CreativeInputs {
  /** Tema açıklanmadıysa kilitli; ZAMAN KARARI SUNUCUNUNDUR, istemci saatiyle açılmaz. */
  themeState: "locked" | "revealed";
  /** Yalnız revealed iken sunucudan gelir; kilitliyken payload'da bulunmaz. */
  themeText?: string;
  revealAt?: string;
  constraints?: string[];
}
export interface TeamOverview {
  name: string; formation: "forming" | "formed" | "none";
  members: TeamMember[]; creative: CreativeInputs;
  /** Takım kuruldu/kurulamadı sonucunun açıklaması. */
  formationNote?: string;
}
