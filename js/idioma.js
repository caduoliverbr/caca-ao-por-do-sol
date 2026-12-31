/* Idioma: o jogo é escrito em português; aqui cada texto que aparece na tela é
   trocado por inglês ou espanhol na hora, e volta ao original em português. */
(() => {
  "use strict";
  // português | inglês | espanhol
  const TAB = `
Caça ao Pôr do Sol|Sunset Hunter|Caza al Atardecer
Multiplayer|Multiplayer|Multijugador
Até 5 na mesma arena|Up to 5 in the same arena|Hasta 5 en la misma arena
Solo|Solo|Un jugador
Robôs ou ondas de inimigos|Bots or enemy waves|Robots u oleadas de enemigos
Hangar|Hangar|Hangar
Ajustes|Settings|Ajustes
Controle|Controller|Mando
Controle ligado|Controller connected|Mando conectado
Controle ligado. Pra trocar um botão, toca na ação e aperta o botão novo.|Controller connected. To change a button, tap the action and press the new button.|Mando conectado. Para cambiar un botón, toca la acción y pulsa el botón nuevo.
Liga o controle no celular ou no PC por Bluetooth ou cabo e aperta qualquer botão dele.|Connect the controller to your phone or PC by Bluetooth or cable and press any button on it.|Conecta el mando al móvil o al PC por Bluetooth o cable y pulsa cualquier botón.
Voltar ao padrão|Reset buttons|Restablecer botones
Aperta...|Press...|Pulsa...
Trocar câmera|Change camera|Cambiar cámara
Microfone|Microphone|Micrófono
Pausa|Pause|Pausa
Minha música|My music|Mi música
Toca na câmera lenta quando tu derruba alguém com míssil. Fica só no teu aparelho.|Plays in slow motion when you take someone down with a missile. It stays on your device only.|Suena en cámara lenta cuando derribas a alguien con misil. Se queda solo en tu dispositivo.
Começa em|Starts at|Empieza en
Escolher arquivo|Choose file|Elegir archivo
Trocar arquivo|Change file|Cambiar archivo
Ouvir|Listen|Escuchar
Tirar|Remove|Quitar
Abrindo a música...|Opening the song...|Abriendo la música...
Não consegui abrir esse arquivo. Tenta um MP3.|Couldn't open that file. Try an MP3.|No pude abrir ese archivo. Prueba un MP3.
Esse arquivo é grande demais. Usa um de até 40 MB.|That file is too big. Use one up to 40 MB.|Ese archivo es demasiado grande. Usa uno de hasta 40 MB.
Idioma|Language|Idioma
Sair|Quit|Salir
Arena com robôs|Arena with bots|Arena con robots
Mata-mata ou Battle Royale|Deathmatch or Battle Royale|Todos contra todos o Battle Royale
Ondas|Waves|Oleadas
Aguenta o máximo que der|Last as long as you can|Aguanta todo lo que puedas
Voltar|Back|Volver
Continuar|Resume|Continuar
Voltar pro menu|Back to menu|Volver al menú
Voar de novo|Fly again|Volar de nuevo
Pausado|Paused|En pausa
Você caiu|You went down|Has caído
Novo recorde!|New record!|¡Nuevo récord!
Até a próxima!|See you next time!|¡Hasta la próxima!
Já pode fechar esta aba.|You can close this tab now.|Ya puedes cerrar esta pestaña.
Voltar pro jogo|Back to the game|Volver al juego
Não abriu|Could not open|No se abrió
Carregando|Loading|Cargando
Mata-mata|Deathmatch|Todos contra todos
Caiu, volta em 3 segundos. Ganha quem derrubar mais até o tempo acabar.|Go down and you're back in 3 seconds. Most kills when time runs out wins.|Si caes, vuelves en 3 segundos. Gana quien derribe más antes de que acabe el tiempo.
Uma vida só. O cerco vai fechando e o último no ar ganha.|One life. The zone closes in and the last one flying wins.|Una sola vida. La zona se cierra y gana el último en el aire.
Mapa|Map|Mapa
Serra no fim de tarde|Sunset mountains|Montañas al atardecer
Serra nevada|Snowy mountains|Montañas nevadas
Serra à tarde|Sunset mountains|Montañas al atardecer
Montando a cidade...|Building the city...|Montando la ciudad...
Não deu pra carregar essa cidade. Confere a internet e tenta de novo.|Couldn't load this city. Check your internet and try again.|No se pudo cargar esta ciudad. Revisa tu internet e inténtalo de nuevo.
Praça da Concórdia|Place de la Concorde|Plaza de la Concordia
Invalides|Les Invalides|Los Inválidos
Pirâmide do Louvre|Louvre Pyramid|Pirámide del Louvre
Torre Montparnasse|Montparnasse Tower|Torre Montparnasse
Ópera Garnier|Palais Garnier|Ópera Garnier
Torres da Paulista|Paulista Avenue Towers|Torres de la Paulista
Auditório Ibirapuera|Ibirapuera Auditorium|Auditorio Ibirapuera
Monumento às Bandeiras|Bandeiras Monument|Monumento a las Banderas
Pavilhão da Bienal|Biennial Pavilion|Pabellón de la Bienal
Aeroporto de Congonhas|Congonhas Airport|Aeropuerto de Congonhas
Edifício Copan|Copan Building|Edificio Copan
Farol Santander|Santander Lighthouse Tower|Faro Santander
Museu do Ipiranga|Ipiranga Museum|Museo de Ipiranga
Edifício Itália|Itália Building|Edificio Italia
Estação da Luz|Luz Station|Estación de la Luz
Mercadão|Municipal Market|Mercado Municipal
Obelisco do Ibirapuera|Ibirapuera Obelisk|Obelisco de Ibirapuera
Oca do Ibirapuera|Ibirapuera Oca|Oca de Ibirapuera
Ponte Estaiada|Cable-Stayed Bridge|Puente Atirantado
Catedral da Sé|Sé Cathedral|Catedral da Sé
Theatro Municipal|Municipal Theatre|Teatro Municipal
Instituto Tomie Ohtake|Tomie Ohtake Institute|Instituto Tomie Ohtake
Museu do Amanhã|Museum of Tomorrow|Museo del Mañana
Arcos da Lapa|Lapa Arches|Arcos de Lapa
Catedral Metropolitana|Metropolitan Cathedral|Catedral Metropolitana
Forte de Copacabana|Copacabana Fort|Fuerte de Copacabana
MAC de Niterói|Niterói Art Museum|MAC de Niterói
Ponte Rio–Niterói|Rio–Niterói Bridge|Puente Río–Niterói
Roda-gigante do Rio|Rio Ferris Wheel|Noria de Río
Sambódromo|Sambadrome|Sambódromo
Aeroporto Santos Dumont|Santos Dumont Airport|Aeropuerto Santos Dumont
Morro da Urca|Urca Hill|Morro da Urca
Espaço|Space|Espacio
Entrar na sala|Join room|Entrar a la sala
Criar sala|Create room|Crear sala
Outra sala|Another room|Otra sala
Código da sala|Room code|Código de la sala
Chamar amigo|Invite a friend|Invitar amigo
Digita o código que teu amigo mandou|Type the code your friend sent|Escribe el código que te mandó tu amigo
Entrar|Join|Entrar
Manda o código pro teu amigo|Send the code to your friend|Mándale el código a tu amigo
O código tem 5 números. Confere com teu amigo.|The code has 5 digits. Check with your friend.|El código tiene 5 números. Confírmalo con tu amigo.
Cidade|City|Ciudad
Modo|Mode|Modo
Boneco|Pilot|Piloto
Cor do caça|Jet color|Color del avión
Cor do detalhe|Detail color|Color del detalle
Toca pra jogar|Tap to play|Toca para jugar
Instalar|Install|Instalar
Joga em tela cheia|Play in full screen|Juega en pantalla completa
O iPhone só deixa em tela cheia abrindo pelo ícone. É rapidinho:|iPhone only allows full screen from the Home Screen icon. It's quick:|El iPhone solo permite pantalla completa desde el icono. Es rápido:
Entendi|Got it|Entendido
Compartilhar|Share|Compartir
Adicionar à Tela de Início|Add to Home Screen|Añadir a pantalla de inicio
Abre o jogo pelo ícone novo|Open the game from the new icon|Abre el juego desde el icono nuevo
Roupa|Outfit|Ropa
Cenário|Scenery|Escenario
Cor da roupa|Outfit color|Color de la ropa
Mapa da partida|Match map|Mapa de la partida
Fundo do saguão|Lobby background|Fondo del vestíbulo
Liso|Plain|Liso
Raios|Bolts|Rayos
Estrelas|Stars|Estrellas
Normal|Default|Normal
Noite|Night|Noche
Pôr do sol|Sunset|Atardecer
Praia|Beach|Playa
Mata|Forest|Bosque
Gelo|Ice|Hielo
Teu boneco|Your pilot|Tu piloto
Teu avião|Your jet|Tu avión
Mudar escolha|Change picks|Cambiar elección
Começar|Start|Empezar
Escolhendo...|Choosing...|Eligiendo...
Tu tá pronto|You're ready|Estás listo
Esperando o criador começar|Waiting for the host to start|Esperando que el creador empiece
Todo mundo pronto. Pode começar!|Everyone's ready. You can start!|Todos listos. ¡Puedes empezar!
O criador saiu. Agora tu é o criador!|The host left. You're the host now!|El creador salió. ¡Ahora eres el creador!
O criador saiu um instante. Esperando ele voltar|The host stepped out. Waiting for them to come back|El creador salió un momento. Esperando que vuelva
O criador da sala tá decolando|The host is taking off|El creador está despegando
Procurando a sala|Finding the room|Buscando la sala
Só um instante|Just a moment|Un momento
Ninguém nessa sala ainda. Confere o código com teu amigo.|Nobody in this room yet. Check the code with your friend.|Aún no hay nadie en esta sala. Confirma el código con tu amigo.
Essa sala já tem 5. Pede outro código pro teu amigo.|This room already has 5. Ask your friend for another code.|Esta sala ya tiene 5. Pide otro código a tu amigo.
Jogar|Play|Jugar
Caça|Jet|Avión
Mudar|Change|Cambiar
Partida|Match|Partida
Começar já|Start now|Empezar ya
Cancelar|Cancel|Cancelar
Aguardando jogadores|Waiting for players|Esperando jugadores
Procurando adversários|Finding opponents|Buscando rivales
Todo mundo pronto|Everyone's ready|Todos listos
Começa em|Starts in|Empieza en
Entrando na sala|Joining room|Entrando a la sala
Preparando|Getting ready|Preparando
O chefe da sala tá decolando|The host is taking off|El anfitrión está despegando
Ops!|Oops!|¡Ups!
Tela cheia|Full screen|Pantalla completa
Sair da tela cheia|Exit full screen|Salir de pantalla completa
Ver a abertura|Watch the intro|Ver la intro
Falas dos pilotos: ligadas|Pilot voices: on|Voces de pilotos: sí
Falas dos pilotos: desligadas|Pilot voices: off|Voces de pilotos: no
Toca pra começar|Tap to start|Toca para empezar
Pular|Skip|Saltar
Durante décadas, acreditamos que éramos os únicos capazes de dominar as estrelas.|For decades, we believed we were the only ones who could master the stars.|Durante décadas creímos ser los únicos capaces de dominar las estrellas.
Estávamos errados.|We were wrong.|Estábamos equivocados.
Uma frota desconhecida surgiu nos limites da galáxia, destruindo tudo em seu caminho.|An unknown fleet appeared at the edge of the galaxy, destroying everything in its path.|Una flota desconocida surgió en los límites de la galaxia, destruyendo todo a su paso.
Agora, o destino da humanidade está nas mãos de um último esquadrão.|Now, the fate of humanity is in the hands of one last squadron.|Ahora, el destino de la humanidad está en manos de un último escuadrón.
Piloto, ligue seus motores. Carregue suas armas.|Pilot, start your engines. Load your weapons.|Piloto, encienda sus motores. Cargue sus armas.
A sobrevivência da humanidade depende de você.|Humanity's survival depends on you.|La supervivencia de la humanidad depende de usted.
Autorizado a decolar!|Cleared for takeoff!|¡Autorizado a despegar!
O cerco tá fechando!|The zone is closing!|¡La zona se cierra!
Último cerco!|Final zone!|¡Última zona!
Fora do cerco! Segue a seta verde|Outside the zone! Follow the green arrow|¡Fuera de la zona! Sigue la flecha verde
Passe por baixo de uma ponte|Fly under a bridge|Pasa por debajo de un puente
Entre por cima e dê uma volta no Maracanã|Drop into the Maracanã and fly a lap|Entra por arriba y da una vuelta en el Maracaná
Por baixo da ponte! +40|Under the bridge! +40|¡Por debajo del puente! +40
Entrou no Maracanã! +50|Inside the Maracanã! +50|¡Dentro del Maracaná! +50
Volta no Maracanã! +150|Maracanã lap! +150|¡Vuelta en el Maracaná! +150
Torre Eiffel|Eiffel Tower|Torre Eiffel
Arco do Triunfo|Arc de Triomphe|Arco del Triunfo
Cristo Redentor|Christ the Redeemer|Cristo Redentor
Pão de Açúcar|Sugarloaf|Pan de Azúcar
Tempo|Time|Tiempo
Vagas livres|Empty slots|Plazas libres
Completar com robôs|Fill with bots|Completar con robots
Só gente|Players only|Solo jugadores
Teu nome|Your name|Tu nombre
Nome da sala|Room name|Nombre de la sala
Entrar na sala|Join room|Entrar en la sala
Convidar|Invite|Invitar
Mandar o link|Send the link|Enviar el enlace
Decolar|Take off|Despegar
Vendo se dá pra jogar online...|Checking online play...|Comprobando el juego en línea...
Todo mundo que digitar o mesmo nome de sala cai junto, até 5.|Everyone who types the same room name plays together, up to 5.|Todos los que escriban el mismo nombre de sala juegan juntos, hasta 5.
Manda o link pros amigos. Quem abrir já cai nesta sala, até 5.|Send friends the link. Anyone who opens it lands in this room, up to 5.|Envía el enlace a tus amigos. Quien lo abra entra en esta sala, hasta 5.
Link copiado. Cola no grupo!|Link copied. Paste it in the group!|Enlace copiado. ¡Pégalo en el grupo!
Essa sala já tem 5. Escolhe outro nome.|This room already has 5. Pick another name.|Esta sala ya tiene 5. Elige otro nombre.
Não deu pra entrar agora. Confere a internet e tenta de novo.|Couldn't join. Check your internet and try again.|No se pudo entrar. Revisa tu internet e inténtalo de nuevo.
Tu não tem permissão pra entrar em salas aqui. Pede pro dono do jogo te convidar.|You don't have permission to join rooms here. Ask the game's owner to invite you.|No tienes permiso para entrar en salas aquí. Pide al dueño del juego que te invite.
O jogo não carregou. Confira a internet e abra a página de novo.|The game didn't load. Check your internet and open the page again.|El juego no cargó. Revisa tu internet y abre la página de nuevo.
Este navegador está sem suporte a 3D. Tente abrir no Chrome ou no Safari.|This browser has no 3D support. Try Chrome or Safari.|Este navegador no admite 3D. Prueba con Chrome o Safari.
Velocidade|Speed|Velocidad
Curva|Turning|Giro
Blindagem|Armour|Blindaje
Canhão|Cannon|Cañón
Mísseis|Missiles|Misiles
Míssil|Missile|Misil
Míssil:|Missile:|Misil:
Cores e piloto|Colours and pilot|Colores y piloto
Escolher|Choose|Elegir
Pronto|Done|Listo
Furtivo: demora o dobro pra ser travado|Stealth: takes twice as long to lock onto|Furtivo: tardan el doble en fijarlo
Blindagem mediana|Average armour|Blindaje medio
A mais rápida de todas|The fastest of all|La más rápida de todas
A mais lenta|The slowest|La más lenta
Aguenta pouco tiro|Can't take many hits|Aguanta pocos disparos
Canhão fraco|Weak cannon|Cañón débil
Canhão que rasga|Cannon that shreds|Cañón demoledor
Faz a curva mais fechada|Makes the tightest turns|Hace el giro más cerrado
Tanque: aguenta muito tiro|Tank: takes a lot of hits|Tanque: aguanta muchos disparos
Vira devagar|Turns slowly|Gira despacio
Um míssil a mais e recarga rápida|One extra missile and fast reload|Un misil más y recarga rápida
Recarga lenta de míssil|Slow missile reload|Recarga lenta de misiles
Equilibrado|Balanced|Equilibrado
Pesado: bate mais forte|Heavy: hits harder|Pesado: pega más fuerte
Veloz: chega antes|Fast: gets there first|Veloz: llega antes
Faz curva fechada|Makes tight turns|Hace giros cerrados
Atirar|Fire|Disparar
Fogo|Fire|Fuego
Turbo|Boost|Turbo
Iscas|Flares|Bengalas
Câmera|Camera|Cámara
Girar|Roll|Girar
Cobra|Cobra|Cobra
Bazuca|Bazooka|Bazuca
Atirar|Shoot|Disparar
Jogada lendária|Legendary play|Jugada legendaria
Liga o turbo e sobe! A escolta vem atrás!|Hit the turbo and climb! The escort is after you!|¡Mete turbo y sube! ¡La escolta te sigue!
Turbo e sobe! Eles vão atacar|Turbo and climb! They will attack|¡Turbo y sube! Van a atacar
Lá vêm eles! Bazuca Premium neles!|Here they come! Premium Bazooka time!|¡Ahí vienen! ¡Dales con la Bazuca Premium!
Bazuca Premium! Derruba os 5!|Premium Bazooka! Take down all 5!|¡Bazuca Premium! ¡Derriba a los 5!
Premium|Premium|Premium
Jogada lendária!|Legendary play!|¡Jugada legendaria!
Voltando|Returning|Volviendo
Mira e atira! 2 tiros|Aim and fire! 2 shots|¡Apunta y dispara! 2 tiros
Ninguém por perto! 2 tiros|Nobody nearby! 2 shots|¡Nadie cerca! 2 tiros
Bazuca liberada!|Bazooka unlocked!|¡Bazuca lista!
Sobe mais pra usar a bazuca|Climb higher to use the bazooka|Sube más para usar la bazuca
Ejetou! Mira e atira: 2 tiros|Ejected! Aim and fire: 2 shots|¡Eyectado! Apunta y dispara: 2 tiros
Acabou! Chama teu avião|Empty! Call your jet|¡Se acabó! Llama a tu avión
Teu avião tá vindo!|Your jet is coming!|¡Tu avión ya viene!
De volta no caça!|Back in the jet!|¡De vuelta en el caza!
Barão Dourado|The Golden Baron|El Barón Dorado
Escolta|Escort|Escolta
O jumbo do Barão Dourado entrou no mapa!|The Golden Baron's jumbo is on the map!|¡El jumbo del Barón Dorado entró al mapa!
A escolta tá vindo atrás de ti!|The escort is coming after you!|¡La escolta viene por ti!
Despista a escolta!|Lose the escort!|¡Despista a la escolta!
Tu sumiu! Segura aí...|They lost sight! Hold on...|¡Te perdieron! Aguanta...
Voa baixo ou te esconde atrás dos prédios e morros|Fly low or hide behind buildings and hills|Vuela bajo o escóndete tras edificios y cerros
Foge! Tu ganhou 50 iscas!|Run! You got 50 flares!|¡Huye! ¡Ganaste 50 señuelos!
Escapou! A escolta te perdeu|You escaped! The escort lost you|¡Escapaste! La escolta te perdió
A escolta desistiu|The escort gave up|La escolta se rindió
Tu derrubou um caça da escolta! +200|You shot down an escort jet! +200|¡Derribaste un caza de la escolta! +200
Tu derrubou um caça da escolta! +400|You shot down an escort jet! +400|¡Derribaste un caza de la escolta! +400
Escolta inteira no chão! +500 moedas|The whole escort is down! +500 coins|¡Toda la escolta cayó! +500 monedas
Tu derrubou o jumbo do Barão! +1000 moedas|You shot down the Baron's jumbo! +1000 coins|¡Derribaste el jumbo del Barón! +1000 monedas
Tu derrubou o jumbo do Barão! +3000|You shot down the Baron's jumbo! +3000|¡Derribaste el jumbo del Barón! +3000
Tu bateu no jumbo!|You crashed into the jumbo!|¡Chocaste con el jumbo!
Dificuldade das máquinas|Machine difficulty|Dificultad de las máquinas
Fácil|Easy|Fácil
Médio|Medium|Medio
Difícil|Hard|Difícil
Muito difícil|Very hard|Muy difícil
Passou direto! Agora é tu atrás dele!|He flew past! Now you're on his tail!|¡Pasó de largo! ¡Ahora vas tú detrás!
Loja|Shop|Tienda
Voz|Voice|Voz
Rádio|Radio|Radio
Som|Sound|Sonido
Menu|Menu|Menú
Vida|Health|Vida
Tu tem|You have|Tienes
moedas. A partida não para enquanto tu compra.|coins. The match keeps going while you shop.|monedas. La partida no se detiene mientras compras.
Voltar pro voo|Back to flying|Volver al vuelo
Sair da arena|Leave arena|Salir de la arena
A próxima rodada já começa.|Next round starts soon.|La próxima ronda ya empieza.
Battle Royale: uma vida só|Battle Royale: one life|Battle Royale: una sola vida
Mata-mata: valendo!|Deathmatch: go!|Todos contra todos: ¡ya!
Decolou!|Airborne!|¡En el aire!
Câmera de fora|Outside view|Cámara exterior
Câmera do nariz|Nose view|Cámara del morro
Dentro da cabine|Cockpit view|Dentro de la cabina
Tu caiu. Assistindo|You're down. Watching|Has caído. Mirando
Microfone aberto|Mic on|Micrófono abierto
Microfone fechado|Mic off|Micrófono cerrado
Microfone não liberado aqui. Usa o Rádio|Mic isn't allowed here. Use Radio|Micrófono no permitido aquí. Usa la Radio
A voz ainda tá conectando|Voice is still connecting|La voz aún se está conectando
Usar|Use|Usar
Em uso|In use|En uso
Barreira do som!|Sound barrier!|¡Barrera del sonido!
Boa!|Nice!|¡Bien!
Bora de novo|Here we go again|Vamos otra vez
Caiu na água!|Into the water!|¡Al agua!
Despistou!|Shook it off!|¡Lo despistaste!
Fora da zona! Volta pro centro|Outside the zone! Head to the centre|¡Fuera de la zona! Vuelve al centro
Volta pra arena!|Return to the arena!|¡Vuelve a la arena!
Míssil!|Missile!|¡Misil!
MÍSSIL!|MISSILE!|¡MISIL!
ALVO TRAVADO|TARGET LOCKED|BLANCO FIJADO
ARMAS|WEAPONS|ARMAS
RADAR|RADAR|RADAR
No ar!|In the air!|¡En el aire!
Nova rodada!|New round!|¡Nueva ronda!
Partida em andamento: tu entra na próxima|Match in progress: you're in the next one|Partida en curso: entras en la próxima
Perdeu uma asa!|You lost a wing!|¡Perdiste un ala!
Tu bateu!|You crashed!|¡Te estrellaste!
Tu tá na frente|You're in the lead|Vas en cabeza
Turbo cheio|Full boost|Turbo lleno
Mísseis cheios|Missiles full|Misiles llenos
+40 de vida|+40 health|+40 de vida
Vitória!|Victory!|¡Victoria!
Passou na brecha! +30|Through the gap! +30|¡Pasaste la brecha! +30
Me cobre!|Cover me!|¡Cúbreme!
Tô indo aí|On my way|Voy para allá
Atrás de ti!|Behind you!|¡Detrás de ti!
Te peguei!|Got you!|¡Te tengo!
Socorro!|Help!|¡Socorro!
Vem pro centro|Come to the centre|Ven al centro
Um acerto derruba|One hit kills|Un impacto derriba
Lento, dá pra fugir|Slow, can be dodged|Lento, se puede esquivar
Chega antes da reação|Hits before they react|Llega antes de que reaccionen
Dois de cada vez|Two at a time|Dos a la vez
Explode em área|Area explosion|Explota en área
Curva fechada|Tight turns|Giro cerrado
Básico|Basic|Básico
Caçador|Hunter|Cazador
Duplo|Twin|Doble
Veloz|Fast|Veloz
Devastador|Devastator|Devastador
Acerte um míssil|Land a missile|Acierta un misil
Atravesse o túnel submerso|Fly through the underwater tunnel|Cruza el túnel sumergido
Derrube 2 caças|Shoot down 2 jets|Derriba 2 cazas
Despiste um míssil com iscas|Shake a missile with flares|Despista un misil con bengalas
Passe de lado numa brecha|Slip sideways through a gap|Pasa de lado por una brecha
Passe por 3 anéis|Fly through 3 rings|Pasa por 3 anillos
Pegue 3 itens|Grab 3 items|Recoge 3 objetos
Quebre a barreira do som|Break the sound barrier|Rompe la barrera del sonido
Jato|Jet|Avión
Pintura|Paint|Pintura
Cores|Colours|Colores
Emblema|Emblem|Emblema
Piloto|Pilot|Piloto
Principal|Main|Principal
Segunda|Second|Segunda
Detalhe|Detail|Detalle
Turbina|Engine|Turbina
Escolher outra cor|Pick another colour|Elegir otro color
Aleatório|Random|Al azar
Nenhum|None|Ninguno
Lisa|Plain|Lisa
Listras|Stripes|Rayas
Camuflado|Camo|Camuflaje
Chamas|Flames|Llamas
Degradê|Gradient|Degradado
Xadrez|Checkers|Ajedrez
Bolinhas|Dots|Lunares
Tigrado|Tiger|Atigrado
Setas|Arrows|Flechas
Azul|Blue|Azul
Laranja|Orange|Naranja
Rosa|Pink|Rosa
Roxa|Purple|Morada
Verde|Green|Verde
Seu nome|Your name|Tu nombre
Alguém|Someone|Alguien`;
  // frases com número ou nome no meio: $1 é o que varia; o que varia também é traduzido quando está na tabela
  const REG = [
    [/^Onda (\d+)(.*)$/, "Wave $1$2", "Oleada $1$2"],
    [/^: tem um ás no grupo$/, ": there's an ace in the group", ": hay un as en el grupo"],
    [/^Onda (\d+): tem um ás no grupo$/, "Wave $1: there's an ace in the group", "Oleada $1: hay un as en el grupo"],
    [/^Recorde nas ondas: (\d+) pontos$/, "Waves record: $1 points", "Récord en oleadas: $1 puntos"],
    [/^(\d+) pontos, onda (\d+)(.*)$/, "$1 points, wave $2$3", "$1 puntos, oleada $2$3"],
    [/^O cerco fecha em (\d+) s$/, "Zone closes in $1 s", "La zona se cierra en $1 s"],
    [/^Fechando (\d+) s$/, "Closing $1 s", "Cerrando $1 s"],
    [/^Sala (.+) · começa em (\d+) s$/, "Room $1 · starts in $2 s", "Sala $1 · empieza en $2 s"],
    [/^Esperando o criador começar\. Mapa: (.+)$/, "Waiting for the host to start. Map: $1", "Esperando que el creador empiece. Mapa: $1"],
    [/^(.+) tá na versão antiga\. Pede pra fechar e abrir o jogo$/, "$1 has the old version. Ask them to close and reopen the game", "$1 tiene la versión vieja. Pídele que cierre y abra el juego"],
    [/^Escolhendo: (.+)$/, "Choosing: $1", "Eligiendo: $1"],
    [/^Começa em (\d+) s$/, "Starts in $1 s", "Empieza en $1 s"],
    [/^Cerco (\d+) s$/, "Zone $1 s", "Zona $1 s"],
    [/^Por baixo: (.+)! \+40$/, "Under: $1! +40", "Por debajo: $1! +40"],
    [/^(\d+) pontos$/, "$1 points", "$1 puntos"],
    [/^(\d+) moedas$/, "$1 coins", "$1 monedas"],
    [/^(\d+) abates?$/, "$1 kills", "$1 derribos"],
    [/^(\d+) vivos$/, "$1 alive", "$1 vivos"],
    [/^(.+) falando$/, "$1 talking", "$1 hablando"],
    [/^Abatido! \+(.*)$/, "Shot down! +$1", "¡Derribado! +$1"],
    [/^Ás abatido! \+(.*)$/, "Ace down! +$1", "¡As derribado! +$1"],
    [/^(.+) (\(\d+\/\d+\))$/, "$1 $2", "$1 $2"],
    [/^Missão: (.+)$/, "Mission: $1", "Misión: $1"],
    [/^Missão cumprida! \+(.*)$/, "Mission complete! +$1", "¡Misión cumplida! +$1"],
    [/^Procurando a galera na sala (.+)$/, "Looking for players in room $1", "Buscando jugadores en la sala $1"],
    [/^Tu derrubou (.+)!$/, "You shot down $1!", "¡Derribaste a $1!"],
    [/^(.+) te derrubou$/, "$1 shot you down", "$1 te derribó"],
    [/^(.+) derrubou (.+)$/, "$1 shot down $2", "$1 derribó a $2"],
    [/^(.+) na frente$/, "$1 leads", "$1 va en cabeza"],
    [/^(.+) venceu$/, "$1 won", "$1 ganó"],
    [/^(.+) entrou$/, "$1 joined", "$1 entró"],
    [/^(.+) saiu$/, "$1 left", "$1 salió"],
    [/^Trombada com (.+)$/, "Collided with $1", "Choque con $1"],
    [/^Míssil de (.+)$/, "Missile from $1", "Misil de $1"],
    [/^Travado (.*)$/, "Locked $1", "Fijado $1"],
    [/^Iscas (\d+)$/, "Flares $1", "Bengalas $1"],
    [/^Cor (.+)$/, "Colour $1", "Color $1"],
    [/^Entra na minha sala: (.+)$/, "Join my room: $1", "Entra en mi sala: $1"],
    [/^(Dedo pra cima|Motion blur|Desfoque|Brilho|Sombras|Painel de números): (.+)$/, null, null],
  ];
  const PARTES = {
    "Dedo pra cima": ["Swipe up", "Dedo hacia arriba"], sobe: ["climb", "sube"], desce: ["dive", "baja"],
    "Motion blur": ["Motion blur", "Motion blur"], Desfoque: ["Depth blur", "Desenfoque"], Brilho: ["Glow", "Brillo"],
    Sombras: ["Shadows", "Sombras"], "Painel de números": ["Flight numbers", "Panel de números"],
    ligado: ["on", "activado"], desligado: ["off", "desactivado"], ligadas: ["on", "activadas"], desligadas: ["off", "desactivadas"],
  };
  const DIC = {};
  for (const l of TAB.trim().split("\n")) {
    const [p, e, s] = l.split("|");
    DIC[p] = [e, s];
  }
  let lg = "pt";
  try {
    lg = localStorage.getItem("caca-idioma") || (/^es/i.test(navigator.language) ? "es" : /^pt/i.test(navigator.language) ? "pt" : "en");
  } catch {}
  let cache = new Map();
  const t = (x) => {
    if (lg === "pt" || !x) return x;
    let r = cache.get(x);
    if (r !== undefined) return r;
    const k = lg === "en" ? 0 : 1,
      m = x.trim();
    r = x;
    if (DIC[m]) r = x.replace(m, () => DIC[m][k]);
    else
      for (const g of REG) {
        const q = m.match(g[0]);
        if (!q) continue;
        const v = q.slice(1).map((w) => (DIC[w] || [w, w])[k]);
        r = g[1] ? g[k + 1].replace(/\$(\d)/g, (_, n) => v[n - 1] ?? "") : q.slice(1).map((w) => (PARTES[w] || [w, w])[k]).join(": ");
        break;
      }
    if (cache.size > 600) cache = new Map();
    cache.set(x, r);
    return r;
  };
  /* o que já foi trocado guarda o original, pra mudar de idioma quantas vezes quiser */
  const orig = new WeakMap();
  const no = (n) => {
    const g = orig.get(n);
    const o = g && n.data === g[1] ? g[0] : n.data;
    const p = n.parentElement;
    if (!p || p.closest("[translate=no],script,style")) return;
    const v = t(o);
    if (g || v !== o) orig.set(n, [o, v]);
    if (n.data !== v) n.data = v;
  };
  const anda = (r) => {
    if (r.nodeType === 3) return no(r);
    if (r.nodeType !== 1) return;
    const w = document.createTreeWalker(r, 4);
    while (w.nextNode()) no(w.currentNode);
  };
  const marca = () => {
    document.documentElement.lang = lg === "pt" ? "pt-BR" : lg;
    for (const b of document.querySelectorAll("#oIdioma button")) b.setAttribute("aria-pressed", b.dataset.v === lg);
    /* rótulos que ficam em atributo (nomes dentro dos botões de voo) */
    for (const a of ["data-n", "placeholder", "aria-label"])
      for (const e of document.querySelectorAll("[" + a + "]")) {
        const c = "_o" + a;
        e[c] ??= e.getAttribute(a);
        e.setAttribute(a, t(e[c]));
      }
  };
  const troca = (x) => {
    lg = x;
    cache = new Map();
    try {
      localStorage.setItem("caca-idioma", x);
    } catch {}
    anda(document.body);
    marca();
  };
  /* texto pintado em canvas (cabine e mira) */
  const ft = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (x, ...r) {
    return ft.call(this, typeof x === "string" ? t(x) : x, ...r);
  };
  new MutationObserver((l) => {
    if (lg === "pt") return;
    for (const m of l) if (m.type === "characterData") no(m.target);
      else m.addedNodes.forEach(anda);
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
  for (const b of document.querySelectorAll("#oIdioma button")) b.addEventListener("click", () => troca(b.dataset.v));
  if (lg !== "pt") anda(document.body);
  marca();
  window.Idioma = { t, troca };
})();
