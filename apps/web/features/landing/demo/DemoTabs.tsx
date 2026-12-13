"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { ApplicationDemo } from "./ApplicationDemo";
import { JournalDemo } from "./JournalDemo";
import { SubmissionDemo } from "./SubmissionDemo";
import { ThemeDemo } from "./ThemeDemo";
import styles from "./Demo.module.css";

const TABS = [
  { id: "takim", label: "Başvuru & Takım", Panel: ApplicationDemo },
  { id: "tema", label: "Tema & Kısıtlar", Panel: ThemeDemo },
  { id: "gunluk", label: "Görev Günlüğü", Panel: JournalDemo },
  { id: "teslim", label: "Güvenli Teslimat & Tarama", Panel: SubmissionDemo },
];

/** Sayfa içi önizleme sekmeleri (rota değil). forceMount: sekme değişince demo durumu sıfırlanmaz. */
export function DemoTabs() {
  return (
    <Tabs.Root defaultValue="takim" className={styles.root}>
      <Tabs.List className={styles.list} aria-label="Platform demosu">
        {TABS.map((tab, i) => (
          <Tabs.Trigger key={tab.id} value={tab.id} className={styles.trigger}>
            <span aria-hidden="true">[0{i + 1}] </span>{tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {TABS.map(({ id, Panel }) => (
        <Tabs.Content key={id} value={id} forceMount className={styles.content}>
          <Panel />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
