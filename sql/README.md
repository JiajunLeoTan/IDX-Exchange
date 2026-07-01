# SQL Data Files

Place the following files in this directory before starting the MySQL container:

- `rets_property.sql`
- `rets_openhouse.sql`

## Download via FTP

1. Install [FileZilla Client](https://filezilla-project.org)
2. Connect with:
   - **Host:** `199.250.207.194`
   - **Username:** `rawfiles@idxexchange.com`
   - **Password:** (provided by your supervisor — type manually, do not paste)
   - **Port:** `21`
3. Download both files from the `sql` folder on the FTP server into this directory.

## Import

If using Docker Compose from the project root:

```bash
docker compose up -d
```

On first start, MySQL automatically imports any `.sql` files in this folder.

To re-import from scratch:

```bash
docker compose down -v
docker compose up -d
```

**Warning:** `docker compose down -v` deletes all database data.
