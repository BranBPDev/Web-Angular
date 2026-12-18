import { Component, inject, signal } from '@angular/core';
import { FilesManager } from '../../../managers/files.manager';
import { UserFile } from '../../../models/user-file.model';
import { AsyncAction } from '../../../utils/async-action';
import { formatSize } from '../../../utils/file';
import { Icon } from '../../ui/icon/icon';
import { Panel } from '../../ui/panel/panel';

/** Subida de documentos (currículum, títulos…) y análisis con IA para completar el perfil. */
@Component({
  selector: 'app-account-files',
  imports: [Panel, Icon],
  templateUrl: './account-files.html',
})
export class AccountFiles {
  protected readonly manager = inject(FilesManager);
  protected readonly upload = new AsyncAction();
  protected readonly working = new AsyncAction();
  protected readonly notice = signal<string | null>(null);
  protected readonly loadFailed = signal(false);

  constructor() {
    this.manager.load().catch(() => this.loadFailed.set(true));
    void import('../../../ai/document-analyzer').catch(() => undefined); // se va descargando mientras el usuario elige el archivo
  }

  protected async onFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    this.notice.set(null);
    await this.upload.run(async () => {
      this.notice.set('Leyendo el documento…');
      this.notice.set(this.summaryText(await this.manager.upload(file, (step) => this.notice.set(step))));
    });
  }

  protected async analyze(file: UserFile): Promise<void> {
    this.notice.set(null);
    await this.working.run(async () => this.notice.set(this.summaryText(await this.manager.reanalyze(file.id))));
  }

  protected async toggleVisible(file: UserFile): Promise<void> {
    this.notice.set(null);
    await this.working.run(() => this.manager.setVisible(file.id, !file.visible));
  }

  protected async remove(file: UserFile): Promise<void> {
    this.notice.set(null);
    await this.working.run(() => this.manager.remove(file.id));
  }

  protected sizeLabel(file: UserFile): string {
    return formatSize(file.sizeBytes);
  }

  protected statusLabel(file: UserFile): string {
    if (file.analysisStatus === 'failed') return 'No se pudo analizar';
    if (file.analysisStatus === 'pending' || !file.analysisSummary) return 'Pendiente de analizar';
    return `Analizado: ${this.summaryParts(file)}`;
  }

  private summaryText(file: UserFile): string {
    return file.analysisSummary ? `Perfil actualizado. Se han añadido ${this.summaryParts(file)}.` : 'Análisis terminado.';
  }

  private summaryParts(file: UserFile): string {
    const summary = file.analysisSummary;
    if (!summary) return '';
    const parts = [
      `${summary.experience} ${summary.experience === 1 ? 'experiencia' : 'experiencias'}`,
      `${summary.education} ${summary.education === 1 ? 'formación' : 'formaciones'}`,
      `${summary.languages} ${summary.languages === 1 ? 'idioma' : 'idiomas'}`,
    ];
    return parts.join(', ');
  }
}
