import { NgClass } from '@angular/common';
import { Component, EventEmitter, OnDestroy, OnInit, Output, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

interface Slide {
  etiqueta: string;
  titulo: string;
  texto: string;
  imagen: string;
}

@Component({
  selector: 'app-hero-carrusel',
  imports: [NgClass],
  templateUrl: './hero-carrusel.html',
  styleUrl: './hero-carrusel.scss',
})
export class HeroCarrusel implements OnInit, OnDestroy {
  @Output() verCatalogo = new EventEmitter<void>();

  protected slides: Slide[] = [
    {
      etiqueta: 'DTF Textil y DTF UV',
      titulo: 'Tu diseño, en cualquier superficie',
      texto: 'Impresión de alta calidad en camisetas, hoodies, tazas, vidrio y más.',
      imagen: 'bolso_lienzo.webp',
    },
    {
      etiqueta: 'Textiles personalizados',
      titulo: 'Ropa con la identidad de tu marca',
      texto: 'Camisetas, hoodies y gorras para equipos, eventos y empresas.',
      imagen: 'hoodie.jpg',
    },
    {
      etiqueta: 'Promocionales y corporativos',
      titulo: 'Detalles que tus clientes recordarán',
      texto: 'Lanyards, esferos, tripticos, diplomas, credenciales y kits ejecutivos con tu logo.',
      imagen: 'kit-ruta-intelbras.webp',
    },

    {
      etiqueta: 'Promocionales y corporativos',
      titulo: 'Detalles que tus clientes recordarán',
      texto: 'Vasos termicos con grabado laser',
      imagen: 'termos-personalizados.webp',
    },
    
    {
      etiqueta: 'Señalética y displays',
      titulo: 'Haz que tu marca se vea desde lejos',
      texto: 'Roll ups, banners y letreros para ferias, locales y eventos.',
      imagen: 'banner-eva-clean.webp',
    },
  ];

  protected actual = signal(0);
  protected pausado = false;
  protected linkWhatsapp = `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent('Hola, quiero cotizar un producto')}`;

  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    this.timer = setInterval(() => {
      if (!this.pausado) this.siguiente();
    }, 5000);
  }

  // Sin esto, el intervalo seguiría corriendo al salir de la página
  ngOnDestroy() {
    clearInterval(this.timer);
  }

  protected siguiente() {
    this.actual.update((i) => (i + 1) % this.slides.length);
  }

  protected anterior() {
    this.actual.update((i) => (i - 1 + this.slides.length) % this.slides.length);
  }

  protected ir(i: number) {
    this.actual.set(i);
  }
}