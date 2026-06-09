import { TestBed } from '@angular/core/testing';

import { ParallelLogin } from './parallel-login';

describe('ParallelLogin', () => {
  let service: ParallelLogin;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ParallelLogin);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
