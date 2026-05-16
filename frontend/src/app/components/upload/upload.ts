import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Loader } from '../loader/loader';

/** Maximum file size in bytes (50 MB) */
const MAX_FILE_SIZE = 50 * 1024 * 1024;

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [FormsModule, Loader],
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})
export class Upload {
  caption = signal('');
  imageFile = signal<File | null>(null);
  videoFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);
  videoPreview = signal<string | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  dragOverImage = signal(false);
  dragOverVideo = signal(false);

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  /* ── File Handlers ────────────────────────────── */

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) this.setImage(input.files[0]);
    // Reset the input so re-selecting the same file triggers change
    input.value = '';
  }

  onVideoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) this.setVideo(input.files[0]);
    // Reset the input so re-selecting the same file triggers change
    input.value = '';
  }

  setImage(file: File): void {
    if (!file.type.startsWith('image/')) {
      this.error.set('Please select a valid image file (JPG, PNG, WebP, or GIF).');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      this.error.set(`Image is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is 50 MB.`);
      return;
    }
    this.imageFile.set(file);
    const reader = new FileReader();
    reader.onload = () => this.imagePreview.set(reader.result as string);
    reader.onerror = () => this.error.set('Failed to read the image file. Please try again.');
    reader.readAsDataURL(file);
    this.error.set(null);
  }

  setVideo(file: File): void {
    if (!file.type.startsWith('video/')) {
      this.error.set('Please select a valid video file (MP4, WebM, or MOV).');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      this.error.set(`Video is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is 50 MB.`);
      return;
    }
    this.videoFile.set(file);
    this.videoPreview.set(URL.createObjectURL(file));
    this.error.set(null);
  }

  removeImage(): void {
    this.imageFile.set(null);
    this.imagePreview.set(null);
  }

  removeVideo(): void {
    const url = this.videoPreview();
    if (url) URL.revokeObjectURL(url);
    this.videoFile.set(null);
    this.videoPreview.set(null);
  }

  /* ── Drag & Drop ──────────────────────────────── */

  onDragOver(event: DragEvent, type: 'image' | 'video'): void {
    event.preventDefault();
    event.stopPropagation();
    if (type === 'image') this.dragOverImage.set(true);
    else this.dragOverVideo.set(true);
  }

  onDragLeave(event: DragEvent, type: 'image' | 'video'): void {
    event.preventDefault();
    event.stopPropagation();
    if (type === 'image') this.dragOverImage.set(false);
    else this.dragOverVideo.set(false);
  }

  onDrop(event: DragEvent, type: 'image' | 'video'): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragOverImage.set(false);
    this.dragOverVideo.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    if (type === 'image') this.setImage(file);
    else this.setVideo(file);
  }

  /* ── Validation ───────────────────────────────── */

  get hasContent(): boolean {
    return !!(
      this.caption().trim() ||
      this.imageFile() ||
      this.videoFile()
    );
  }

  /* ── Submit ───────────────────────────────────── */

  analyze(): void {
    if (!this.hasContent || this.loading()) return;

    this.loading.set(true);
    this.error.set(null);

    this.api
      .analyzeContent(
        this.caption() || null,
        this.imageFile(),
        this.videoFile()
      )
      .subscribe({
        next: (result) => {
          this.loading.set(false);
          // Navigate to analysis page, passing data via state
          this.router.navigate(['/analysis'], { state: { result } });
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(
            err.error?.message ||
              err.error?.error ||
              'Something went wrong. Please try again.'
          );
        },
      });
  }
}
