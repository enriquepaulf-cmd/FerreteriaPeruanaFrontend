import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlmacenService } from '../../services/almacen';
import { Almacen } from '../../model/almacen';

@Component({
  selector: 'app-gestion-almacenes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './gestion-almacenes.html'
})
export class GestionAlmacenesComponent implements OnInit {

  almacenes: Almacen[]          = [];
  almacenesFiltrados: Almacen[] = [];

  cargando     = false;
  errorMsg     = '';
  exitoMsg     = '';
  mostrarModal = false;
  busqueda     = '';

  almacenForm!: FormGroup;

  private fb             = inject(FormBuilder);
  private almacenService = inject(AlmacenService);

  readonly tiposSugeridos = [
    'Sanitarios', 'Pisos y Acabados', 'Pinturas',
    'Herramientas', 'Ferretería General', 'Materiales de Construcción'
  ];

  ngOnInit(): void {
    this.construirFormulario();
    this.cargarDatos();
  }

  construirFormulario(): void {
    this.almacenForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(120)]],
      tipo:   ['', [Validators.required, Validators.maxLength(60)]],
    });
  }

  cargarDatos(): void {
    this.cargando = true;
    this.errorMsg = '';
    this.almacenService.getAlmacenes().subscribe({
      next: (data) => {
        this.almacenes          = data;
        this.almacenesFiltrados = data;
        this.cargando           = false;
      },
      error: () => {
        this.errorMsg = 'No se pudo conectar al servidor. Verifica que el backend esté activo.';
        this.cargando = false;
      }
    });
  }

  filtrar(termino: string): void {
    this.busqueda = termino;
    const t = termino.toLowerCase();
    this.almacenesFiltrados = this.almacenes.filter(a =>
      a.nombre.toLowerCase().includes(t) ||
      a.tipo.toLowerCase().includes(t)
    );
  }

  abrirModal(): void {
    this.almacenForm.reset();
    this.exitoMsg     = '';
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

  onSubmit(): void {
    if (this.almacenForm.invalid) return;

    const nuevo: Almacen = this.almacenForm.value;

    this.almacenService.registrarAlmacen(nuevo).subscribe({
      next: (guardado) => {
        this.almacenes.unshift(guardado);
        this.filtrar(this.busqueda);
        this.exitoMsg = `✅ Almacén "${guardado.nombre}" registrado correctamente.`;
        this.almacenForm.reset();
        setTimeout(() => this.cerrarModal(), 1500);
      },
      error: (err) => {
        this.errorMsg = 'Error al guardar: ' + (err.error?.message || err.error || 'Verifica el backend.');
      }
    });
  }

  trackById(_: number, a: Almacen) { return a.idAlmacen; }
}
