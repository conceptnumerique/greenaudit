from django.shortcuts import render


def home(request):
    """Rendu de la page d'accueil avec articles WordPress optionnels."""
    posts = []
    try:
        import requests
        r = requests.get(
            'https://blog.example.com/wp-json/wp/v2/posts?per_page=3',
            timeout=5
        )
        if r.status_code == 200:
            posts = r.json()
    except Exception:
        # En cas d'erreur réseau ou absence de dépendance, on retourne une liste vide
        posts = []
    
    return render(request, 'landing/index.html', {'posts': posts})


def about(request):
    """Rendu de la page À propos."""
    return render(request, 'landing/about.html')


def services(request):
    """Rendu de la page Services."""
    return render(request, 'landing/services.html')


def contact(request):
    """Rendu de la page Contact."""
    if request.method == 'POST':
        # Traitement du formulaire (optionnel, peut être amélioré)
        # Pour l'instant, affichage simple du template contact
        pass
    return render(request, 'landing/contact.html')

