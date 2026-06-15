FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build-env
WORKDIR /app

COPY *.sln ./
COPY SpaceExplorer.Core/*.csproj ./SpaceExplorer.Core/
COPY SpaceExplorer.Infrastructure/*.csproj ./SpaceExplorer.Infrastructure/
COPY SpaceExplorer.API/*.csproj ./SpaceExplorer.API/
COPY SpaceExplorer.Tests/*.csproj ./SpaceExplorer.Tests/
RUN dotnet restore

COPY . ./
RUN dotnet publish SpaceExplorer.API/SpaceExplorer.API.csproj -c Release -o out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build-env /app/out .

EXPOSE 8080
ENTRYPOINT ["dotnet", "SpaceExplorer.API.dll"]