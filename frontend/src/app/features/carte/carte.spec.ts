import { ComponentFixture, TestBed } from '@angular/core/testing';
import type * as L from 'leaflet';

import { Carte } from './carte';

describe('Carte', () => {
  let component: Carte;
  let fixture: ComponentFixture<Carte>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Carte]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Carte);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits mapClick when the map is clicked', (done) => {
    component.mapClick.subscribe((latlng) => {
      expect(latlng).toBeTruthy();
      done();
    });

    const mapElement: HTMLElement = fixture.nativeElement.querySelector('.carte__map');
    const rect = mapElement.getBoundingClientRect();
    mapElement.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      }),
    );
  });

  it('binds a popup with the number, name and note to each marker', () => {
    component.steps = [
      { id: 's1', name: 'Tour Eiffel', note: 'Vue magnifique au coucher du soleil', lat: 48.8584, lng: 2.2945 },
      { id: 's2', name: 'Louvre', note: null, lat: 48.8606, lng: 2.3376 },
    ];
    component.ngOnChanges({ steps: {} as never });

    const markers = (component as unknown as { markers: L.Marker[] }).markers;
    expect(markers.length).toBe(2);

    const firstContent = markers[0].getPopup()?.getContent() as HTMLElement;
    expect(firstContent.textContent).toContain('1. Tour Eiffel');
    expect(firstContent.textContent).toContain('Vue magnifique au coucher du soleil');

    const secondContent = markers[1].getPopup()?.getContent() as HTMLElement;
    expect(secondContent.textContent).toContain('2. Louvre');
  });

  it('draws a polyline connecting the steps in order', () => {
    component.steps = [
      { id: 's1', name: 'A', note: null, lat: 48.85, lng: 2.35 },
      { id: 's2', name: 'B', note: null, lat: 45.75, lng: 4.85 },
    ];
    component.ngOnChanges({ steps: {} as never });

    const polyline = (component as unknown as { polyline?: L.Polyline }).polyline;
    expect(polyline).toBeTruthy();

    const latlngs = polyline!.getLatLngs() as L.LatLng[];
    expect(latlngs.length).toBe(2);
    expect(latlngs[0].lat).toBeCloseTo(48.85);
    expect(latlngs[1].lat).toBeCloseTo(45.75);
  });

  it('does not draw a polyline with a single step', () => {
    component.steps = [{ id: 's1', name: 'A', note: null, lat: 48.85, lng: 2.35 }];
    component.ngOnChanges({ steps: {} as never });

    const polyline = (component as unknown as { polyline?: L.Polyline }).polyline;
    expect(polyline).toBeFalsy();
  });

  it('emits deleteStep when the popup delete button is clicked, without triggering mapClick', () => {
    component.steps = [{ id: 's1', name: 'Tour Eiffel', note: null, lat: 48.8584, lng: 2.2945 }];
    component.ngOnChanges({ steps: {} as never });

    const markers = (component as unknown as { markers: L.Marker[] }).markers;
    markers[0].openPopup(); // attache réellement le contenu de la popup au DOM de la carte, pour tester la propagation de l'événement

    const popupContent = markers[0].getPopup()?.getContent() as HTMLElement;
    const deleteButton = popupContent.querySelector('.carte-popup__delete') as HTMLButtonElement;
    expect(deleteButton).toBeTruthy();

    let deletedId: string | undefined;
    component.deleteStep.subscribe((id) => (deletedId = id));

    let mapClickFired = false;
    component.mapClick.subscribe(() => (mapClickFired = true));

    deleteButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(deletedId).toBe('s1');
    expect(mapClickFired).toBeFalse();
  });
});
