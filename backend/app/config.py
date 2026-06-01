from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str
    allowed_origins: str = "http://localhost:3000"

    # env_file is a fallback for local dev; in Docker all vars come from env_file/.env via compose
    model_config = {"env_file": (".env", "../.env"), "extra": "ignore"}

    @property
    def origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]


settings = Settings()
