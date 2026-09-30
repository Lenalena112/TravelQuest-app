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
});
