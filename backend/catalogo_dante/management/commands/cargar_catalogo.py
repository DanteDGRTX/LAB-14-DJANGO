from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = 'Alias compatible con Laboratorio 13 que ejecuta seed_shopy.'

    def handle(self, *args, **options):
        call_command('seed_shopy')
