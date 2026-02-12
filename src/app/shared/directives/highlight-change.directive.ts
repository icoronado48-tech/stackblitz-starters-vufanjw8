import { Directive, ElementRef, Input, OnChanges, SimpleChanges, Renderer2, OnInit } from '@angular/core';

@Directive({
  selector: '[appHighlightChange]',
  standalone: true
})
export class HighlightChangeDirective implements OnInit, OnChanges {
  @Input() appHighlightChange: number = 0;
  
  private previousValue: number | null = null;
  private animationTimeout: any;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    // Inicializar el valor previo
    this.previousValue = this.appHighlightChange;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appHighlightChange'] && !changes['appHighlightChange'].firstChange) {
      const currentValue = changes['appHighlightChange'].currentValue;
      const previousValue = this.previousValue;

      // Solo aplicar animación si hay cambio real
      if (previousValue !== null && currentValue !== previousValue) {
        this.applyHighlight(currentValue > previousValue);
      }

      // Actualizar valor previo
      this.previousValue = currentValue;
    }
  }

  /**
   * Aplica el highlight con animación según si el precio subió o bajó
   */
  private applyHighlight(isIncrease: boolean): void {
    // Limpiar timeout anterior si existe
    if (this.animationTimeout) {
      clearTimeout(this.animationTimeout);
    }

    // Remover clases anteriores
    this.renderer.removeClass(this.el.nativeElement, 'price-increase');
    this.renderer.removeClass(this.el.nativeElement, 'price-decrease');

    // Agregar clase según el cambio
    const className = isIncrease ? 'price-increase' : 'price-decrease';
    this.renderer.addClass(this.el.nativeElement, className);

    // Aplicar estilos de animación
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'all 0.3s ease-in-out');
    
    if (isIncrease) {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', 'rgba(34, 197, 94, 0.2)');
      this.renderer.setStyle(this.el.nativeElement, 'color', '#16a34a');
      this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1.05)');
    } else {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', 'rgba(239, 68, 68, 0.2)');
      this.renderer.setStyle(this.el.nativeElement, 'color', '#dc2626');
      this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1.05)');
    }

    // Remover el highlight después de 600ms
    this.animationTimeout = setTimeout(() => {
      this.renderer.setStyle(this.el.nativeElement, 'background-color', 'transparent');
      this.renderer.setStyle(this.el.nativeElement, 'color', 'inherit');
      this.renderer.setStyle(this.el.nativeElement, 'transform', 'scale(1)');
      
      this.renderer.removeClass(this.el.nativeElement, className);
    }, 600);
  }

  ngOnDestroy(): void {
    if (this.animationTimeout) {
      clearTimeout(this.animationTimeout);
    }
  }
}