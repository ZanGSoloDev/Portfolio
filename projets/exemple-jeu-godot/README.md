# Exemple — Jeu de plateforme

Ceci est un **article exemple**. Chaque projet a son propre dossier avec un `README.md`
(l'article, écrit en Markdown) et un dossier `images/`.

![Premier niveau](images/niveau.svg)

## Le concept

Décris ici l'idée du projet, ce qui le rend intéressant, et ce que tu as appris.

## Ce que j'ai fait

- Mouvement du joueur avec saut variable
- Ennemis avec une petite machine à états
- Menu principal et sauvegarde

## Un bout de code

```gdscript
func _physics_process(delta):
    if not is_on_floor():
        velocity.y += gravity * delta
    if Input.is_action_just_pressed("jump") and is_on_floor():
        velocity.y = JUMP_VELOCITY
    move_and_slide()
```

## Ce que j'améliorerais

> Une section honnête sur les limites et les prochaines étapes, ça fait toujours bonne impression.

| Version | Date       | Changement        |
|---------|------------|-------------------|
| 0.1     | 2026-11-01 | Premier prototype |
| 1.0     | 2026-12-08 | Version publiée   |
