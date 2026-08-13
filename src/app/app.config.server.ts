import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config'; // <-- Nota la ruta correcta

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering()
  ]
};

// Se exporta de forma nombrada (export const)
export const config = mergeApplicationConfig(appConfig, serverConfig);