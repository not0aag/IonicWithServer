import { Injectable, inject, signal } from '@angular/core';

import type { ThemePreference } from './models';
import { StorageService } from './storage.service';

const THEME_KEY = 'harbor.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storage = inject(StorageService);
  readonly preference = signal<ThemePreference>('system');

  async restore(): Promise<void> {
    const stored = (await this.storage.get(THEME_KEY)) as ThemePreference | null;
    await this.setPreference(stored ?? 'system', false);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (this.preference() === 'system') {
        this.apply('system');
      }
    });
  }

  async setPreference(preference: ThemePreference, persist = true): Promise<void> {
    this.preference.set(preference);
    this.apply(preference);
    if (persist) {
      await this.storage.set(THEME_KEY, preference);
    }
  }

  private apply(preference: ThemePreference): void {
    const dark =
      preference === 'dark' || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('ion-palette-dark', dark);
  }
}
