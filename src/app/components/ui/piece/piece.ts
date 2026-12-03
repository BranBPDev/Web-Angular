import { Component } from '@angular/core';

/**
 * Contenedor con forma de pieza de puzle. La primera pieza de un puzle tiene el borde superior plano; las demás,
 * un hueco arriba que encaja con el saliente de la anterior. La última no tiene saliente abajo. Todo se resuelve en
 * CSS según la posición dentro de <app-puzzle>.
 */
@Component({
  selector: 'app-piece',
  templateUrl: './piece.html',
})
export class Piece {}
