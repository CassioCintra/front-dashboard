export function configurationOf(clientId: string): string {
  return `spring:
  security:
    oauth2:
      client:
        registration:
          feature-flag:
            client-id: ${clientId}
            client-secret: \${FEATURE_FLAG_CLIENT_SECRET}
            authorization-grant-type: client_credentials
            scope: flags:read
            provider: ms-auth
        provider:
          ms-auth:
            token-uri: <endereço do ms-auth>/oauth2/token

feature-flag:
  service-name: <serviço das flags>
  environment: <dev, staging ou prod>
  consul:
    url: <endereço do Consul>
`;
}
