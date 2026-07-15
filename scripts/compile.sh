#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "Usage: $0 <application-directory>" >&2
  exit 2
}

[[ $# -eq 1 ]] || usage

application_dir="$(realpath "$1")"
[[ -d "$application_dir" ]] || {
  echo "Application directory not found: $application_dir" >&2
  exit 1
}

detect_engine() {
  local source_file="$1"
  local default_engine="$2"
  local line
  local engine="$default_engine"
  local count=0

  while IFS= read -r line && (( count < 20 )); do
    ((count += 1))
    if [[ "$line" =~ ^%\ *!TEX\ +program\ *=\ *(pdflatex|xelatex|lualatex)[[:space:]]*$ ]]; then
      engine="${BASH_REMATCH[1]}"
      break
    fi
  done < "$source_file"

  printf '%s\n' "$engine"
}

compile_document() {
  local basename="$1"
  local default_engine="$2"
  local source_file="$application_dir/$basename.tex"

  [[ -f "$source_file" ]] || {
    echo "Required source not found: $source_file" >&2
    exit 1
  }

  local engine
  engine="$(detect_engine "$source_file" "$default_engine")"

  command -v "$engine" >/dev/null 2>&1 || {
    echo "LaTeX engine not found: $engine" >&2
    exit 1
  }

  echo "Compiling $basename.tex with $engine"
  (
    cd "$application_dir"
    "$engine" -interaction=nonstopmode -halt-on-error "$basename.tex"
    "$engine" -interaction=nonstopmode -halt-on-error "$basename.tex"
  )

  [[ -f "$application_dir/$basename.pdf" ]] || {
    echo "Compilation completed without producing $basename.pdf" >&2
    exit 1
  }
}

compile_document "cv" "lualatex"
compile_document "cover" "xelatex"

rm -f \
  "$application_dir"/*.aux \
  "$application_dir"/*.log \
  "$application_dir"/*.out \
  "$application_dir"/*.toc \
  "$application_dir"/*.fls \
  "$application_dir"/*.fdb_latexmk \
  "$application_dir"/*.synctex.gz

echo "Created:"
echo "  $application_dir/cv.pdf"
echo "  $application_dir/cover.pdf"
