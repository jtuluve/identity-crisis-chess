import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { Prisma, Turn, PieceType, GameStatus } from "@prisma/client";
import { PrismaService } from "../../config/prisma.service";
import { Chess } from "chess.js";

@Injectable()
export class GameService {
  constructor(private db: PrismaService) {}

  async createGame({ boardConfig, ...rest }: Prisma.GameCreateInput) {
    return await this.db.game.create({
      data: {
        boardConfig,
        ...rest,
      },
    });
  }

  /**
   * Execute a move in a game with proper validation
   */
  async makeMove(
    gameId: string,
    from: string,
    to: string,
    userId: string,
    promotion?: PieceType
  ) {
    // Fetch game + board config
    const game = await this.db.game.findUnique({
      where: { id: gameId },
      include: {
        boardConfig: true,
        playerGames: { include: { user: true } },
      },
    });

    if (!game) throw new NotFoundException("Game not found");
    if (game.status !== GameStatus.ONGOING)
      throw new BadRequestException("Game is not ongoing");

    // Check if user is part of game
    const playerGame = game.playerGames.find((pg) => pg.userId === userId);
    if (!playerGame)
      throw new BadRequestException("User is not part of this game");

    // Apply roleOverride
    const roleOverride = game.boardConfig.roleOverride || "rnbqkp"; // default
    const actualOrder = "rnbqkp"; // standard order
    const mapping: Record<string, string> = {};

    for (let i = 0; i < actualOrder.length; i++) {
      mapping[actualOrder[i]] = roleOverride[i]; // lowercase
      mapping[actualOrder[i].toUpperCase()] = roleOverride[i].toUpperCase(); // uppercase
    }

    // Replace pieces in FEN with roleOverride mapping
    const fenParts = game.boardState.split(" ");
    const piecePlacement = fenParts[0]
      .split("")
      .map((char) => mapping[char] ?? char)
      .join("");
    const overriddenFEN = [piecePlacement, ...fenParts.slice(1)].join(" ");

    // Initialize chess engine with overridden FEN
    const chess = new Chess(overriddenFEN);

    // Check turn
    if (playerGame.color.slice(0, 1).toLowerCase() !== chess.turn())
      throw new BadRequestException("Not your turn");

    // Validate move format
    if (!this.isValidMoveFormat(from) || !this.isValidMoveFormat(to))
      throw new BadRequestException("Invalid move format");

    // Execute move
    const moveResult = chess.move({ from, to, promotion });
    if (!moveResult) throw new BadRequestException("Illegal move");

    // Create move record in DB
    await this.db.move.create({
      data: {
        from,
        to,
        pieceType: moveResult.piece.toLowerCase() as PieceType,
        turn: chess.turn() === "w" ? Turn.WHITE : Turn.BLACK,
        notation: moveResult.san,
        game: { connect: { id: gameId } },
      },
    });

    // Update game state
    const updatedGame = await this.db.game.update({
      where: { id: gameId },
      data: {
        boardState: chess.fen(),
      },
      include: { playerGames: { include: { user: true } } },
    });

    return {
      game: updatedGame,
      move: {
        from,
        to,
        pieceType: moveResult.piece.toLowerCase() as PieceType,
        turn: playerGame.color === "WHITE" ? Turn.WHITE : Turn.BLACK,
        boardState: chess.fen(),
      },
    };
  }

  async getFullGameById(id: string) {
    return await this.db.game.findUnique({
      where: { id },
      include: {
        boardConfig: true,
        moves: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  }

  async getAllGames() {
    return await this.db.game.findMany();
  }

  async getGameById(id: string) {
    return await this.db.game.findUnique({
      where: { id },
    });
  }

  /**
   * Validate move format (e.g., 'e2', 'e4')
   */
  private isValidMoveFormat(move: string): boolean {
    const regex = /^[a-h][1-8]$/;
    return regex.test(move);
  }

  /**
   * Create game with players
   */
  async createGameWithPlayers(
    boardConfigId: string | null,
    whitePlayerId: string,
    blackPlayerId: string
  ) {
    const gameData: any = {};

    if (boardConfigId) {
      gameData.boardConfig = { connect: { id: boardConfigId } };
    }

    const game = await this.db.game.create({
      data: gameData,
    });

    // Create player game records
    await Promise.all([
      this.db.playerGame.create({
        data: {
          game: { connect: { id: game.id } },
          user: { connect: { id: whitePlayerId } },
          color: Turn.WHITE,
        },
      }),
      this.db.playerGame.create({
        data: {
          game: { connect: { id: game.id } },
          user: { connect: { id: blackPlayerId } },
          color: Turn.BLACK,
        },
      }),
    ]);

    return game;
  }
}
