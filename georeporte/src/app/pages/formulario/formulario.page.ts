import { Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonInput, IonItem, IonLabel,
  IonList, IonMenuButton, IonSelect, IonSelectOption, IonSpinner, IonTextarea, IonTitle, IonToolbar, NavController,
  ViewWillEnter,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';
import {
  CATEGORY, CATEGORY_KEYS, GeoPoint, PRIORITY, PRIORITY_KEYS, ReportCategory, ReportPriority,
} from '../../core/models/report.model';
import { FeedbackService } from '../../core/services/feedback.service';
import { LocationInfo, LocationInfoService } from '../../core/services/location-info.service';
import { NetworkService } from '../../core/services/network.service';
import { PeripheralsService } from '../../core/services/peripherals.service';
import { ReportStore } from '../../core/services/report.store';
import { OfflineBannerComponent } from '../../shared/offline-banner.component';

/** Crea un reporte (/tabs/nuevo) o edita uno existente (/editar/:id). */
@Component({
  selector: 'app-formulario',
  templateUrl: './formulario.page.html',
  styleUrl: './formulario.page.scss',
  imports: [
    ReactiveFormsModule, OfflineBannerComponent, IonBackButton, IonButton, IonButtons, IonContent, IonFooter,
    IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonMenuButton, IonSelect, IonSelectOption, IonSpinner,
    IonTextarea, IonTitle, IonToolbar,
  ],
})
export class FormularioPage implements ViewWillEnter {
  readonly id = input<string>();

  private readonly store = inject(ReportStore);
  private readonly device = inject(PeripheralsService);
  private readonly locationInfo = inject(LocationInfoService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly nav = inject(NavController);
  protected readonly network = inject(NetworkService);

  protected readonly categories = CATEGORY_KEYS.map((key) => ({ key, label: CATEGORY[key].label }));
  protected readonly priorities = PRIORITY_KEYS.map((key) => ({ key, label: PRIORITY[key] }));
  protected readonly editing = computed(() => !!this.id());
  protected readonly saving = signal(false);
  protected readonly locating = signal(false);
  protected readonly capturing = signal(false);
  protected readonly photo = signal<string | null>(null);
  protected readonly location = signal<GeoPoint | null>(null);
  protected readonly info = signal<LocationInfo>({});
  protected readonly locationError = signal<string | null>(null);

  private thumb: string | undefined;
  private photoChanged = false;
  private loadedId: string | null | undefined;

  protected readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true, validators: [Validators.required, Validators.minLength(5), Validators.maxLength(80)],
    }),
    category: new FormControl<ReportCategory | null>(null, Validators.required),
    priority: new FormControl<ReportPriority>('media', { nonNullable: true, validators: Validators.required }),
    description: new FormControl('', {
      nonNullable: true, validators: [Validators.required, Validators.minLength(10), Validators.maxLength(400)],
    }),
  });

  /** Ionic conserva la página en memoria: este evento sí ocurre en cada visita. */
  async ionViewWillEnter(): Promise<void> {
    const id = this.id() ?? null;
    if (this.loadedId !== id) {
      this.loadedId = id;
      if (id) await this.loadExisting(id);
    }
    if (!id && !this.location()) await this.locate();
  }

  protected errorOf(field: 'title' | 'description' | 'category'): string {
    const errors = this.form.controls[field].errors;
    if (!errors) return '';
    if (errors['required']) {
      return { title: 'Escriba un título.', description: 'Describa el problema.', category: 'Elija una categoría.' }[field];
    }
    if (errors['minlength']) return `Escriba al menos ${errors['minlength'].requiredLength} caracteres.`;
    return `Use como máximo ${errors['maxlength'].requiredLength} caracteres.`;
  }

  protected async addPhoto(from: 'camera' | 'gallery'): Promise<void> {
    this.capturing.set(true);
    const result = await this.device.takePhoto(from);
    this.capturing.set(false);
    if (result.ok) {
      this.photo.set(result.value.full);
      this.thumb = result.value.thumb;
      this.photoChanged = true;
    } else if (result.reason !== 'cancelled') {
      await this.feedback.toast(result.message, 'warning');
    }
  }

  protected removePhoto(): void {
    this.photo.set(null);
    this.thumb = undefined;
    this.photoChanged = true;
  }

  protected async locate(): Promise<void> {
    if (this.locating()) return;
    this.locating.set(true);
    this.locationError.set(null);
    const result = await this.device.currentPosition();
    if (result.ok) {
      this.location.set(result.value);
      this.info.set({});
      if (this.network.online()) this.info.set(await firstValueFrom(this.locationInfo.lookup(result.value)));
    } else {
      this.locationError.set(result.message);
    }
    this.locating.set(false);
  }

  protected async save(): Promise<void> {
    if (this.saving()) return; // evita envíos duplicados por doble toque
    // Uno a uno: así cada componente de Ionic muestra su mensaje de error.
    Object.values(this.form.controls).forEach((control) => control.markAsTouched());
    if (this.form.invalid) {
      await this.feedback.toast('Revise los campos marcados.', 'warning');
      return;
    }
    this.saving.set(true);
    try {
      const { title, description, category, priority } = this.form.getRawValue();
      const draft = {
        title: title.trim(), description: description.trim(), category: category!, priority,
        thumb: this.thumb, hasPhoto: !!this.photo(), location: this.location() ?? undefined,
        address: this.info().address, weather: this.info().weather,
      };
      const id = this.id();
      if (id) {
        await this.store.update(id, draft, this.photoChanged ? this.photo() : undefined);
      } else {
        await this.store.create(draft, this.photo() ?? undefined);
      }
      await this.device.confirmHaptic();
      await this.feedback.toast(
        this.network.online()
          ? (id ? 'Cambios guardados.' : 'Reporte creado.')
          : 'Guardado en el teléfono. Se enviará al recuperar internet.',
        this.network.online() ? 'success' : 'warning');
      if (id) {
        this.nav.back();
      } else {
        this.reset();
        await this.router.navigateByUrl('/tabs/reportes');
      }
    } catch {
      await this.feedback.toast('No se pudo guardar. Libere espacio en el teléfono e intente otra vez.', 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  private async loadExisting(id: string): Promise<void> {
    const report = this.store.byId(id);
    if (!report) {
      await this.router.navigateByUrl('/tabs/reportes');
      return;
    }
    this.form.reset({
      title: report.title, description: report.description, category: report.category, priority: report.priority,
    });
    this.thumb = report.thumb;
    this.photo.set((await this.store.photo(id)) ?? report.thumb ?? null);
    this.photoChanged = false;
    this.location.set(report.location ?? null);
    this.info.set({ address: report.address, weather: report.weather });
  }

  private reset(): void {
    this.form.reset();
    this.photo.set(null);
    this.thumb = undefined;
    this.photoChanged = false;
    this.location.set(null);
    this.info.set({});
  }
}
